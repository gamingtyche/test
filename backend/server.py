from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import hmac
import hashlib
import base64
import json
from cashfree_pg.api_client import ApiClient
from cashfree_pg.configuration import Configuration
from cashfree_pg.models.create_order_request import CreateOrderRequest
from cashfree_pg.models.customer_details import CustomerDetails
from cashfree_pg.models.order_meta import OrderMeta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 7  # 7 days

# Cashfree Config
CASHFREE_CLIENT_ID = os.environ.get('CASHFREE_CLIENT_ID')
CASHFREE_CLIENT_SECRET = os.environ.get('CASHFREE_CLIENT_SECRET')
CASHFREE_ENVIRONMENT = os.environ.get('CASHFREE_ENVIRONMENT', 'production')

# Initialize Cashfree configuration
cashfree_config = Configuration(
    host="https://api.cashfree.com/pg" if CASHFREE_ENVIRONMENT == 'production' else "https://sandbox.cashfree.com/pg"
)
cashfree_config.api_key['x-client-id'] = CASHFREE_CLIENT_ID
cashfree_config.api_key['x-client-secret'] = CASHFREE_CLIENT_SECRET

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    token: str
    user: User

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image: str
    images: List[str] = []
    in_stock: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image: str
    images: List[str] = []

class CartItem(BaseModel):
    product_id: str
    quantity: int

class Cart(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[CartItem]
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[Dict]
    total: float
    status: str = "pending"
    shipping_address: Dict
    payment_session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    items: List[Dict]
    total: float
    shipping_address: Dict

class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    excerpt: str
    image: str
    author: str
    published_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogPostCreate(BaseModel):
    title: str
    content: str
    excerpt: str
    image: str
    author: str = "Odhanee Boutique"

class ContactMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    message: str

class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    content: str
    rating: int
    image: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestimonialCreate(BaseModel):
    name: str
    content: str
    rating: int
    image: str = "https://ui-avatars.com/api/?name=User&background=064E3B&color=fff"

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    user_id: str
    user_name: str
    rating: int
    comment: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReviewCreate(BaseModel):
    rating: int
    comment: str

class Wishlist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    product_ids: List[str] = []
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WishlistItem(BaseModel):
    product_id: str

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    cf_order_id: Optional[str] = None
    user_id: Optional[str] = None
    order_id: str
    amount: float
    currency: str
    payment_status: str
    status: str
    payment_method: Optional[str] = None
    metadata: Dict = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, email: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)) -> dict:
    user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    if not user or not user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# Auth Routes
@api_router.post("/auth/signup", response_model=UserResponse)
async def signup(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = hash_password(user_data.password)
    user = User(email=user_data.email, name=user_data.name)
    user_doc = user.model_dump()
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    user_doc['password'] = hashed_pw
    
    await db.users.insert_one(user_doc)
    token = create_token(user.id, user.email)
    return UserResponse(token=token, user=user)

@api_router.post("/auth/login", response_model=UserResponse)
async def login(login_data: UserLogin):
    user_doc = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user_doc or not verify_password(login_data.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**{k: v for k, v in user_doc.items() if k != 'password'})
    token = create_token(user.id, user.email)
    return UserResponse(token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0, "password": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

# Product Routes
@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None, limit: int = 100):
    query = {"category": category} if category else {}
    products = await db.products.find(query, {"_id": 0}).limit(limit).to_list(limit)
    
    for p in products:
        if isinstance(p['created_at'], str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if isinstance(product['created_at'], str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    
    return Product(**product)

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate):
    product = Product(**product_data.model_dump())
    product_doc = product.model_dump()
    product_doc['created_at'] = product_doc['created_at'].isoformat()
    
    await db.products.insert_one(product_doc)
    return product

# Cart Routes
@api_router.get("/cart", response_model=Cart)
async def get_cart(current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    if not cart:
        cart = Cart(user_id=current_user['user_id'], items=[])
        cart_doc = cart.model_dump()
        cart_doc['updated_at'] = cart_doc['updated_at'].isoformat()
        await db.carts.insert_one(cart_doc)
    else:
        if isinstance(cart['updated_at'], str):
            cart['updated_at'] = datetime.fromisoformat(cart['updated_at'])
        cart = Cart(**cart)
    
    return cart

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    if not cart:
        cart = Cart(user_id=current_user['user_id'], items=[item])
        cart_doc = cart.model_dump()
        cart_doc['updated_at'] = cart_doc['updated_at'].isoformat()
        await db.carts.insert_one(cart_doc)
    else:
        items = cart['items']
        found = False
        for i in items:
            if i['product_id'] == item.product_id:
                i['quantity'] += item.quantity
                found = True
                break
        if not found:
            items.append(item.model_dump())
        
        await db.carts.update_one(
            {"user_id": current_user['user_id']},
            {"$set": {"items": items, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
    
    return {"message": "Item added to cart"}

@api_router.post("/cart/remove")
async def remove_from_cart(product_id: str, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    if cart:
        items = [i for i in cart['items'] if i['product_id'] != product_id]
        await db.carts.update_one(
            {"user_id": current_user['user_id']},
            {"$set": {"items": items, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
    
    return {"message": "Item removed from cart"}

@api_router.post("/cart/clear")
async def clear_cart(current_user: dict = Depends(get_current_user)):
    await db.carts.update_one(
        {"user_id": current_user['user_id']},
        {"$set": {"items": [], "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Cart cleared"}

# Order Routes
@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate, current_user: dict = Depends(get_current_user)):
    order = Order(
        user_id=current_user['user_id'],
        items=order_data.items,
        total=order_data.total,
        shipping_address=order_data.shipping_address
    )
    order_doc = order.model_dump()
    order_doc['created_at'] = order_doc['created_at'].isoformat()
    
    await db.orders.insert_one(order_doc)
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders(current_user: dict = Depends(get_current_user), limit: int = 50):
    orders = await db.orders.find({"user_id": current_user['user_id']}, {"_id": 0}).limit(limit).to_list(limit)
    
    for o in orders:
        if isinstance(o['created_at'], str):
            o['created_at'] = datetime.fromisoformat(o['created_at'])
    
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": current_user['user_id']}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if isinstance(order['created_at'], str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    
    return Order(**order)

# Cashfree Payment Routes
@api_router.post("/checkout/session")
async def create_checkout_session(
    checkout_req: CheckoutRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        order = await db.orders.find_one({"id": checkout_req.order_id, "user_id": current_user['user_id']}, {"_id": 0})
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
        
        # Create Cashfree order using direct API call
        import requests
        
        headers = {
            'x-client-id': CASHFREE_CLIENT_ID,
            'x-client-secret': CASHFREE_CLIENT_SECRET,
            'x-api-version': '2023-08-01',
            'Content-Type': 'application/json'
        }
        
        cashfree_order_id = f"order_{order['id']}_{int(datetime.now(timezone.utc).timestamp())}"
        
        payload = {
            'order_id': cashfree_order_id,
            'order_amount': float(order['total']),
            'order_currency': 'INR',
            'customer_details': {
                'customer_id': current_user['user_id'],
                'customer_email': order.get('shipping_address', {}).get('email', user.get('email', 'customer@example.com')),
                'customer_phone': order.get('shipping_address', {}).get('phone', '9999999999'),
                'customer_name': order.get('shipping_address', {}).get('fullName', user.get('name', 'Customer'))
            },
            'order_meta': {
                'return_url': f"{checkout_req.origin_url}/checkout/success?order_id={order['id']}",
                'notify_url': f"{os.environ['REACT_APP_BACKEND_URL']}/api/webhook/cashfree"
            }
        }
        
        api_url = "https://api.cashfree.com/pg/orders" if CASHFREE_ENVIRONMENT == 'production' else "https://sandbox.cashfree.com/pg/orders"
        
        response = requests.post(api_url, json=payload, headers=headers)
        
        if response.status_code not in [200, 201]:
            logger.error(f"Cashfree API error: {response.text}")
            raise HTTPException(status_code=400, detail=f"Failed to create Cashfree order: {response.text}")
        
        cashfree_order = response.json()
        
        # Store payment transaction
        payment_txn = PaymentTransaction(
            session_id=cashfree_order.get('payment_session_id'),
            cf_order_id=cashfree_order.get('cf_order_id'),
            user_id=current_user['user_id'],
            order_id=order['id'],
            amount=order['total'],
            currency="INR",
            payment_status="pending",
            status="initiated",
            metadata={"order_id": order['id'], "cashfree_order_id": cashfree_order_id}
        )
        payment_doc = payment_txn.model_dump()
        payment_doc['created_at'] = payment_doc['created_at'].isoformat()
        payment_doc['updated_at'] = payment_doc['updated_at'].isoformat()
        await db.payment_transactions.insert_one(payment_doc)
        
        await db.orders.update_one(
            {"id": order['id']},
            {"$set": {
                "payment_session_id": cashfree_order.get('payment_session_id'),
                "cf_order_id": cashfree_order.get('cf_order_id'),
                "cashfree_order_id": cashfree_order_id
            }}
        )
        
        return {
            "payment_session_id": cashfree_order.get('payment_session_id'),
            "cf_order_id": cashfree_order.get('cf_order_id'),
            "order_id": order['id']
        }
    except Exception as e:
        logger.error(f"Checkout session creation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/checkout/status/{order_id}")
async def get_checkout_status(order_id: str, current_user: dict = Depends(get_current_user)):
    try:
        order = await db.orders.find_one({"id": order_id, "user_id": current_user['user_id']}, {"_id": 0})
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        if not order.get('cf_order_id'):
            return {"status": "pending", "payment_status": "not_initiated"}
        
        # Fetch order status from Cashfree
        import requests
        
        headers = {
            'x-client-id': CASHFREE_CLIENT_ID,
            'x-client-secret': CASHFREE_CLIENT_SECRET,
            'x-api-version': '2023-08-01'
        }
        
        api_url = f"https://api.cashfree.com/pg/orders/{order.get('cashfree_order_id', order.get('cf_order_id'))}/payments" if CASHFREE_ENVIRONMENT == 'production' else f"https://sandbox.cashfree.com/pg/orders/{order.get('cashfree_order_id', order.get('cf_order_id'))}/payments"
        
        response = requests.get(api_url, headers=headers)
        
        if response.status_code == 200:
            payments = response.json()
            if payments and len(payments) > 0:
                payment = payments[0]
                payment_status = payment.get('payment_status')
                
                # Update order status
                if payment_status == "SUCCESS":
                    await db.orders.update_one(
                        {"id": order_id},
                        {"$set": {"status": "paid"}}
                    )
                    await db.payment_transactions.update_one(
                        {"order_id": order_id},
                        {"$set": {
                            "payment_status": "paid",
                            "status": "complete",
                            "payment_method": payment.get('payment_method'),
                            "updated_at": datetime.now(timezone.utc).isoformat()
                        }}
                    )
                    
                    # Log email notification
                    user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
                    if user:
                        logger.info(f"Order confirmed for {user['email']}: Order #{order_id}, Amount: ₹{order['total']}")
                    
                    return {"status": "complete", "payment_status": "paid"}
                elif payment_status in ["FAILED", "CANCELLED", "USER_DROPPED"]:
                    return {"status": "failed", "payment_status": payment_status.lower()}
                else:
                    return {"status": "pending", "payment_status": payment_status.lower()}
        
        return {"status": "pending", "payment_status": "checking"}
    except Exception as e:
        logger.error(f"Status check failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/webhook/cashfree")
async def cashfree_webhook(request: Request):
    try:
        body = await request.body()
        signature = request.headers.get("x-webhook-signature")
        timestamp = request.headers.get("x-webhook-timestamp")
        
        if not signature or not timestamp:
            raise HTTPException(status_code=401, detail="Missing webhook signature")
        
        # Verify webhook signature
        signed_payload = f"{timestamp}.{body.decode('utf-8')}"
        expected_signature = base64.b64encode(
            hmac.new(
                CASHFREE_CLIENT_SECRET.encode(),
                signed_payload.encode(),
                hashlib.sha256
            ).digest()
        ).decode()
        
        if not hmac.compare_digest(signature, expected_signature):
            raise HTTPException(status_code=401, detail="Invalid signature")
        
        import json
        payload = json.loads(body)
        
        event_type = payload.get("type")
        data = payload.get("data", {})
        
        if event_type == "PAYMENT_SUCCESS_WEBHOOK":
            order_data = data.get("order", {})
            payment_data = data.get("payment", {})
            
            cf_order_id = order_data.get("order_id")
            
            # Find order by cf_order_id
            order = await db.orders.find_one({"cf_order_id": cf_order_id}, {"_id": 0})
            
            if order:
                await db.orders.update_one(
                    {"id": order['id']},
                    {"$set": {"status": "paid"}}
                )
                
                await db.payment_transactions.update_one(
                    {"order_id": order['id']},
                    {"$set": {
                        "payment_status": "paid",
                        "status": "complete",
                        "payment_method": payment_data.get("payment_method"),
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }}
                )
                
                logger.info(f"Order {order['id']} marked as paid via webhook")
        
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Blog Routes
@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts(limit: int = 50):
    posts = await db.blog_posts.find({}, {"_id": 0}).sort("published_at", -1).limit(limit).to_list(limit)
    
    for p in posts:
        if isinstance(p['published_at'], str):
            p['published_at'] = datetime.fromisoformat(p['published_at'])
    
    return posts

@api_router.get("/blog/{post_id}", response_model=BlogPost)
async def get_blog_post(post_id: str):
    post = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    
    if isinstance(post['published_at'], str):
        post['published_at'] = datetime.fromisoformat(post['published_at'])
    
    return BlogPost(**post)

@api_router.post("/blog", response_model=BlogPost)
async def create_blog_post(post_data: BlogPostCreate):
    post = BlogPost(**post_data.model_dump())
    post_doc = post.model_dump()
    post_doc['published_at'] = post_doc['published_at'].isoformat()
    
    await db.blog_posts.insert_one(post_doc)
    return post

# Contact Route
@api_router.post("/contact")
async def submit_contact(message_data: ContactMessageCreate):
    message = ContactMessage(**message_data.model_dump())
    message_doc = message.model_dump()
    message_doc['created_at'] = message_doc['created_at'].isoformat()
    
    await db.contact_messages.insert_one(message_doc)
    return {"message": "Message received. We'll get back to you soon!"}

# Testimonial Routes
@api_router.get("/testimonials", response_model=List[Testimonial])
async def get_testimonials(limit: int = 20):
    testimonials = await db.testimonials.find({}, {"_id": 0}).limit(limit).to_list(limit)
    
    for t in testimonials:
        if isinstance(t['created_at'], str):
            t['created_at'] = datetime.fromisoformat(t['created_at'])
    
    return testimonials

@api_router.post("/testimonials", response_model=Testimonial)
async def create_testimonial(testimonial_data: TestimonialCreate):
    testimonial = Testimonial(**testimonial_data.model_dump())
    testimonial_doc = testimonial.model_dump()
    testimonial_doc['created_at'] = testimonial_doc['created_at'].isoformat()
    
    await db.testimonials.insert_one(testimonial_doc)
    return testimonial

# Review Routes
@api_router.get("/products/{product_id}/reviews", response_model=List[Review])
async def get_product_reviews(product_id: str, limit: int = 100):
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).limit(limit).to_list(limit)
    
    for r in reviews:
        if isinstance(r['created_at'], str):
            r['created_at'] = datetime.fromisoformat(r['created_at'])
    
    return reviews

@api_router.post("/products/{product_id}/reviews", response_model=Review)
async def create_review(product_id: str, review_data: ReviewCreate, current_user: dict = Depends(get_current_user)):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    
    review = Review(
        product_id=product_id,
        user_id=current_user['user_id'],
        user_name=user['name'],
        rating=review_data.rating,
        comment=review_data.comment
    )
    review_doc = review.model_dump()
    review_doc['created_at'] = review_doc['created_at'].isoformat()
    
    await db.reviews.insert_one(review_doc)
    return review

# Wishlist Routes
@api_router.get("/wishlist", response_model=Wishlist)
async def get_wishlist(current_user: dict = Depends(get_current_user)):
    wishlist = await db.wishlists.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    if not wishlist:
        wishlist = Wishlist(user_id=current_user['user_id'], product_ids=[])
        wishlist_doc = wishlist.model_dump()
        wishlist_doc['updated_at'] = wishlist_doc['updated_at'].isoformat()
        await db.wishlists.insert_one(wishlist_doc)
    else:
        if isinstance(wishlist['updated_at'], str):
            wishlist['updated_at'] = datetime.fromisoformat(wishlist['updated_at'])
        wishlist = Wishlist(**wishlist)
    
    return wishlist

@api_router.post("/wishlist/add")
async def add_to_wishlist(item: WishlistItem, current_user: dict = Depends(get_current_user)):
    wishlist = await db.wishlists.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    
    if not wishlist:
        wishlist = Wishlist(user_id=current_user['user_id'], product_ids=[item.product_id])
        wishlist_doc = wishlist.model_dump()
        wishlist_doc['updated_at'] = wishlist_doc['updated_at'].isoformat()
        await db.wishlists.insert_one(wishlist_doc)
    else:
        product_ids = wishlist.get('product_ids', [])
        if item.product_id not in product_ids:
            product_ids.append(item.product_id)
            await db.wishlists.update_one(
                {"user_id": current_user['user_id']},
                {"$set": {"product_ids": product_ids, "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
    
    return {"message": "Added to wishlist"}

@api_router.delete("/wishlist/remove")
async def remove_from_wishlist(product_id: str, current_user: dict = Depends(get_current_user)):
    wishlist = await db.wishlists.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    if wishlist:
        product_ids = [pid for pid in wishlist.get('product_ids', []) if pid != product_id]
        await db.wishlists.update_one(
            {"user_id": current_user['user_id']},
            {"$set": {"product_ids": product_ids, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
    
    return {"message": "Removed from wishlist"}

# Admin Routes
@api_router.get("/admin/stats")
async def get_admin_stats(admin_user: dict = Depends(get_admin_user)):
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_users = await db.users.count_documents({})
    total_revenue = await db.orders.aggregate([
        {"$match": {"status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]).to_list(1)
    
    revenue = total_revenue[0]['total'] if total_revenue else 0
    
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_users": total_users,
        "total_revenue": revenue
    }

@api_router.get("/admin/products")
async def get_all_products_admin(admin_user: dict = Depends(get_admin_user)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    for p in products:
        if isinstance(p['created_at'], str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    return products

@api_router.put("/admin/products/{product_id}")
async def update_product_admin(product_id: str, product_data: ProductCreate, admin_user: dict = Depends(get_admin_user)):
    result = await db.products.update_one(
        {"id": product_id},
        {"$set": product_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product updated successfully"}

@api_router.delete("/admin/products/{product_id}")
async def delete_product_admin(product_id: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@api_router.get("/admin/orders")
async def get_all_orders_admin(admin_user: dict = Depends(get_admin_user), limit: int = 100):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    for o in orders:
        if isinstance(o['created_at'], str):
            o['created_at'] = datetime.fromisoformat(o['created_at'])
    return orders

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status_admin(order_id: str, status: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order status updated successfully"}

@api_router.get("/admin/users")
async def get_all_users_admin(admin_user: dict = Depends(get_admin_user), limit: int = 100):
    users = await db.users.find({}, {"_id": 0, "password": 0}).limit(limit).to_list(limit)
    for u in users:
        if isinstance(u['created_at'], str):
            u['created_at'] = datetime.fromisoformat(u['created_at'])
    return users

@api_router.put("/admin/blog/{post_id}")
async def update_blog_post_admin(post_id: str, post_data: BlogPostCreate, admin_user: dict = Depends(get_admin_user)):
    result = await db.blog_posts.update_one(
        {"id": post_id},
        {"$set": post_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return {"message": "Blog post updated successfully"}

@api_router.delete("/admin/blog/{post_id}")
async def delete_blog_post_admin(post_id: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.blog_posts.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return {"message": "Blog post deleted successfully"}

@api_router.delete("/admin/testimonials/{testimonial_id}")
async def delete_testimonial_admin(testimonial_id: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.testimonials.delete_one({"id": testimonial_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return {"message": "Testimonial deleted successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()