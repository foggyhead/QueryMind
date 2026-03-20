import asyncio
import random
from datetime import datetime, timedelta
from faker import Faker
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select, func, text

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.database import Base, User, Product, Order, OrderItem, Review
from app.config import settings

fake = Faker()

COUNTRIES = [
    "United States", "United Kingdom", "Germany", "France", "Canada",
    "Australia", "Japan", "Brazil", "India", "Netherlands", "Spain",
    "Italy", "Sweden", "South Korea", "Singapore"
]

PLANS = ["free", "pro", "enterprise"]
PLAN_WEIGHTS = [0.6, 0.3, 0.1]

CATEGORIES = ["Electronics", "Clothing", "Books", "Home & Garden", "Sports", "Beauty", "Toys", "Food"]

ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"]
STATUS_WEIGHTS = [0.1, 0.15, 0.2, 0.45, 0.1]

PRODUCT_NAMES = {
    "Electronics": ["Wireless Headphones", "USB-C Hub", "Mechanical Keyboard", "4K Webcam",
                    "Smart Watch", "Portable SSD", "Gaming Mouse", "LED Monitor"],
    "Clothing": ["Classic Oxford Shirt", "Slim Chinos", "Merino Wool Sweater", "Leather Belt",
                 "Canvas Sneakers", "Cashmere Scarf", "Denim Jacket", "Linen Trousers"],
    "Books": ["The Data Model Resource", "Clean Code", "Designing Data-Intensive Apps",
              "The Pragmatic Programmer", "SQL Performance", "System Design Interview",
              "You Don't Know JS", "The Phoenix Project"],
    "Home & Garden": ["Ceramic Plant Pot", "Bamboo Cutting Board", "Cast Iron Skillet",
                      "Cotton Throw Pillow", "Desk Lamp", "French Press Coffee Maker",
                      "Stainless Steel Kettle", "Linen Napkin Set"],
    "Sports": ["Yoga Mat", "Resistance Band Set", "Running Water Bottle", "Jump Rope",
               "Foam Roller", "Gym Gloves", "Tennis Racket", "Cycling Gloves"],
    "Beauty": ["Vitamin C Serum", "Moisturizing Face Mask", "Natural Deodorant",
               "Bamboo Toothbrush Set", "Argan Oil Shampoo", "Rose Water Toner",
               "SPF 50 Sunscreen", "Lavender Body Lotion"],
    "Toys": ["Wooden Building Blocks", "Magnetic Tiles", "Science Kit", "Art Supply Set",
             "Puzzle 1000pcs", "Card Game Set", "Mini Chess Set", "Plush Animal"],
    "Food": ["Organic Coffee Beans", "Artisan Dark Chocolate", "Extra Virgin Olive Oil",
             "Raw Honey", "Specialty Sea Salt", "Cold Brew Kit", "Nut Butter Pack", "Herbal Tea Collection"]
}


def random_date(start_days_ago: int, end_days_ago: int = 0) -> datetime:
    start = datetime.utcnow() - timedelta(days=start_days_ago)
    end = datetime.utcnow() - timedelta(days=end_days_ago)
    delta = end - start
    random_seconds = random.randint(0, int(delta.total_seconds()))
    return start + timedelta(seconds=random_seconds)


async def seed_database():
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check if already seeded
        result = await session.execute(select(func.count()).select_from(User))
        user_count = result.scalar()
        if user_count and user_count > 0:
            print(f"Database already seeded with {user_count} users. Skipping.")
            await engine.dispose()
            return

        print("Seeding database...")

        # Seed users
        users = []
        emails_used = set()
        for i in range(100):
            email = fake.email()
            while email in emails_used:
                email = fake.email()
            emails_used.add(email)

            user = User(
                name=fake.name(),
                email=email,
                created_at=random_date(365, 0),
                country=random.choice(COUNTRIES),
                plan=random.choices(PLANS, weights=PLAN_WEIGHTS)[0],
            )
            session.add(user)
            users.append(user)

        await session.flush()
        print(f"  Created {len(users)} users")

        # Seed products
        products = []
        for category, names in PRODUCT_NAMES.items():
            for name in names:
                price = round(random.uniform(9.99, 299.99), 2)
                if category == "Electronics":
                    price = round(random.uniform(29.99, 499.99), 2)
                elif category == "Books":
                    price = round(random.uniform(9.99, 49.99), 2)
                elif category == "Food":
                    price = round(random.uniform(7.99, 39.99), 2)

                product = Product(
                    name=name,
                    category=category,
                    price=price,
                    stock_quantity=random.randint(0, 200),
                    created_at=random_date(400, 30),
                )
                session.add(product)
                products.append(product)

        await session.flush()
        print(f"  Created {len(products)} products")

        # Seed orders and order_items
        orders = []
        order_items_list = []
        # 80% of users have at least 1 order
        ordering_users = random.sample(users, min(80, len(users)))

        order_count = 0
        item_count = 0
        for _ in range(200):
            user = random.choice(ordering_users)
            order_date = random_date(300, 0)
            items_in_order = random.randint(1, 5)
            chosen_products = random.sample(products, min(items_in_order, len(products)))

            total_amount = 0
            temp_items = []
            for product in chosen_products:
                qty = random.randint(1, 3)
                unit_price = product.price
                total_amount += qty * unit_price
                temp_items.append((product, qty, unit_price))

            order = Order(
                user_id=user.id,
                total_amount=round(total_amount, 2),
                status=random.choices(ORDER_STATUSES, weights=STATUS_WEIGHTS)[0],
                created_at=order_date,
            )
            session.add(order)
            orders.append(order)
            await session.flush()

            for product, qty, unit_price in temp_items:
                item = OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=qty,
                    unit_price=unit_price,
                )
                session.add(item)
                item_count += 1

            order_count += 1

        await session.flush()
        print(f"  Created {order_count} orders with {item_count} order items")

        # Seed reviews
        review_count = 0
        used_combos = set()
        attempts = 0
        while review_count < 150 and attempts < 500:
            attempts += 1
            user = random.choice(users)
            product = random.choice(products)
            combo = (user.id, product.id)
            if combo in used_combos:
                continue
            used_combos.add(combo)

            rating = random.choices([1, 2, 3, 4, 5], weights=[0.05, 0.1, 0.15, 0.35, 0.35])[0]
            comments = {
                5: ["Absolutely love it!", "Exceeded expectations.", "Best purchase this year.", "Highly recommend.", "Perfect quality."],
                4: ["Really good product.", "Very happy with it.", "Great value for money.", "Minor issues but overall great.", "Would buy again."],
                3: ["It's okay, does the job.", "Average quality.", "Decent but not amazing.", "Mixed feelings.", "Could be better."],
                2: ["Disappointed overall.", "Quality not as described.", "Had issues from the start.", "Would not recommend.", "Expected more."],
                1: ["Terrible product.", "Complete waste of money.", "Broke within a week.", "Do not buy.", "Very poor quality."],
            }

            review = Review(
                user_id=user.id,
                product_id=product.id,
                rating=rating,
                comment=random.choice(comments[rating]),
                created_at=random_date(200, 0),
            )
            session.add(review)
            review_count += 1

        await session.flush()
        print(f"  Created {review_count} reviews")

        await session.commit()
        print("Database seeded successfully!")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed_database())
