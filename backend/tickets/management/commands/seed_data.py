from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from tickets.models import Ticket

User = get_user_model()


class Command(BaseCommand):
    help = "Seed the database with initial tickets and demo users"

    def handle(self, *args, **options):
        # Create tickets (matching frontend mock data)
        tickets_data = [
            {
                "name": "General Admission",
                "price": 25.00,
                "description": "Access to all general areas, food tastings, and live entertainment.",
                "available": 200,
            },
            {
                "name": "VIP Experience",
                "price": 75.00,
                "description": "Premium access with exclusive tastings, priority seating, and a welcome cocktail.",
                "available": 50,
            },
            {
                "name": "Chef's Table",
                "price": 150.00,
                "description": "The ultimate experience: private dining with world-class chefs and wine pairing.",
                "available": 20,
            },
        ]

        for data in tickets_data:
            ticket, created = Ticket.objects.get_or_create(
                name=data["name"],
                defaults=data,
            )
            status = "Created" if created else "Already exists"
            self.stdout.write(f"  {status}: {ticket.name}")

        # Create demo users (matching frontend mock data)
        users_data = [
            {
                "email": "maria@usfq.edu.ec",
                "first_name": "María",
                "last_name": "López",
                "role": "admin",
                "password": "admin123",
            },
            {
                "email": "carlos@usfq.edu.ec",
                "first_name": "Carlos",
                "last_name": "Ruiz",
                "role": "staff",
                "password": "staff123",
            },
            {
                "email": "ana@usfq.edu.ec",
                "first_name": "Ana",
                "last_name": "Torres",
                "role": "user",
                "password": "user123",
            },
        ]

        for data in users_data:
            password = data.pop("password")
            user, created = User.objects.get_or_create(
                email=data["email"],
                defaults={
                    "username": data["email"].split("@")[0],
                    **data,
                },
            )
            if created:
                user.set_password(password)
                if data["role"] == "admin":
                    user.is_staff = True
                    user.is_superuser = True
                user.save()
                self.stdout.write(f"  Created user: {user.email} ({user.role})")
            else:
                self.stdout.write(f"  Already exists: {user.email}")

        self.stdout.write(self.style.SUCCESS("\nSeed data loaded successfully!"))
