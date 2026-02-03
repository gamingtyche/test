import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_products():
    existing = await db.products.count_documents({})
    if existing > 0:
        print(f"Products already exist ({existing}). Skipping seed.")
        return
    
    products = [
        {
            "id": "prod-1",
            "name": "Embroidered Silk Saree",
            "description": "Exquisite hand-embroidered pure silk saree with intricate traditional motifs. Perfect for weddings and special occasions.",
            "price": 299.00,
            "category": "Sarees",
            "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1583391733981-5ab949b99cfd?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "prod-2",
            "name": "Designer Anarkali Suit",
            "description": "Elegant anarkali suit with intricate zari work and beautiful embroidery. Comes with matching dupatta.",
            "price": 189.00,
            "category": "Suits",
            "image": "https://images.unsplash.com/photo-1583391733981-5ab949b99cfd?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1583391733981-5ab949b99cfd?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "prod-3",
            "name": "Banarasi Brocade Lehenga",
            "description": "Stunning Banarasi lehenga with traditional brocade work. A timeless piece for your special day.",
            "price": 449.00,
            "category": "Lehengas",
            "image": "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "prod-4",
            "name": "Cotton Palazzo Set",
            "description": "Comfortable cotton kurta with palazzo pants. Perfect for casual wear and everyday elegance.",
            "price": 89.00,
            "category": "Casual",
            "image": "https://images.unsplash.com/photo-1609606528217-a0c19baa5ec6?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1609606528217-a0c19baa5ec6?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "prod-5",
            "name": "Georgette Party Wear",
            "description": "Stylish georgette dress with modern cuts and elegant draping. Perfect for cocktail parties.",
            "price": 149.00,
            "category": "Party Wear",
            "image": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "prod-6",
            "name": "Velvet Bridal Lehenga",
            "description": "Luxurious velvet lehenga with heavy embroidery and stone work. The perfect bridal ensemble.",
            "price": 599.00,
            "category": "Bridal",
            "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop",
            "images": [
                "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop"
            ],
            "in_stock": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.products.insert_many(products)
    print(f"Seeded {len(products)} products")

async def seed_blog_posts():
    existing = await db.blog_posts.count_documents({})
    if existing > 0:
        print(f"Blog posts already exist ({existing}). Skipping seed.")
        return
    
    posts = [
        {
            "id": "blog-1",
            "title": "New Bridal Collection 2025",
            "excerpt": "Discover our exquisite new bridal collection featuring traditional craftsmanship with modern elegance.",
            "content": "We are thrilled to unveil our 2025 Bridal Collection, a stunning array of designs that celebrate the timeless beauty of traditional Indian bridal wear while embracing contemporary aesthetics. Each piece in this collection has been meticulously crafted by our skilled artisans, featuring intricate embroidery, luxurious fabrics, and attention to detail that sets Odhanee Boutique apart. From classic red lehengas adorned with gold zari work to modern pastel ensembles with delicate thread work, our collection offers something for every bride's unique style and vision for her special day.",
            "image": "https://images.unsplash.com/photo-1705232497552-abd05ad64485?w=1200&auto=format&fit=crop",
            "author": "Odhanee Boutique",
            "published_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "blog-2",
            "title": "The Art of Hand Embroidery",
            "excerpt": "Explore the intricate craft of traditional hand embroidery that makes each piece unique.",
            "content": "At Odhanee Boutique, we take immense pride in preserving the ancient art of hand embroidery. Each stitch tells a story, each pattern holds centuries of tradition. Our master craftspeople spend countless hours bringing these designs to life, using techniques passed down through generations. From the delicate chikankari work of Lucknow to the rich zardozi embroidery of royal courts, we incorporate various traditional techniques to create pieces that are not just garments, but works of art. In this post, we take you behind the scenes to meet our artisans and understand the dedication and skill that goes into every creation.",
            "image": "https://images.unsplash.com/photo-1759925847175-01d42373454b?w=1200&auto=format&fit=crop",
            "author": "Odhanee Boutique",
            "published_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "blog-3",
            "title": "Festive Season Styling Guide",
            "excerpt": "Expert tips on choosing the perfect outfit for every festive occasion.",
            "content": "The festive season is upon us, and it's time to shine! Whether you're attending a Diwali celebration, a wedding, or a family gathering, choosing the right outfit is essential. In this comprehensive styling guide, we share our expert tips on selecting colors that complement your skin tone, choosing fabrics appropriate for the season and occasion, and accessorizing to complete your look. We also discuss how to mix traditional and contemporary elements to create a style that's uniquely yours. From statement jewelry to the perfect dupatta draping technique, we cover everything you need to know to make a lasting impression this festive season.",
            "image": "https://images.unsplash.com/photo-1583391733981-5ab949b99cfd?w=1200&auto=format&fit=crop",
            "author": "Odhanee Boutique",
            "published_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.blog_posts.insert_many(posts)
    print(f"Seeded {len(posts)} blog posts")

async def seed_testimonials():
    existing = await db.testimonials.count_documents({})
    if existing > 0:
        print(f"Testimonials already exist ({existing}). Skipping seed.")
        return
    
    testimonials = [
        {
            "id": "test-1",
            "name": "Priya Sharma",
            "content": "Absolutely stunning collection! I purchased a bridal lehenga from Odhanee and received countless compliments. The craftsmanship is exceptional and the attention to detail is remarkable. Highly recommend!",
            "rating": 5,
            "image": "https://ui-avatars.com/api/?name=Priya+Sharma&background=064E3B&color=fff&size=200",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "test-2",
            "name": "Anjali Reddy",
            "content": "The quality of fabrics and embroidery work is outstanding. I've been a customer for over 2 years now and every purchase has exceeded my expectations. The team is also very professional and helpful.",
            "rating": 5,
            "image": "https://ui-avatars.com/api/?name=Anjali+Reddy&background=064E3B&color=fff&size=200",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "test-3",
            "name": "Meera Patel",
            "content": "Beautiful traditional designs with a modern touch. I love how they preserve traditional craftsmanship while keeping up with contemporary trends. My go-to boutique for all special occasions!",
            "rating": 5,
            "image": "https://ui-avatars.com/api/?name=Meera+Patel&background=064E3B&color=fff&size=200",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "test-4",
            "name": "Kavita Singh",
            "content": "Excellent customer service and gorgeous outfits. The saree I bought for my sister's wedding was absolutely perfect. Thank you Odhanee for making special moments even more memorable!",
            "rating": 5,
            "image": "https://ui-avatars.com/api/?name=Kavita+Singh&background=064E3B&color=fff&size=200",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.testimonials.insert_many(testimonials)
    print(f"Seeded {len(testimonials)} testimonials")

async def main():
    print("Starting database seeding...")
    await seed_products()
    await seed_blog_posts()
    await seed_testimonials()
    print("Database seeding complete!")
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
