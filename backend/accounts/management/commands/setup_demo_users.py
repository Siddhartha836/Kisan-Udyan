"""
Management command: setup_demo_users
Creates all demo users for the Kisan Udyan platform if they don't exist.
Usage: python manage.py setup_demo_users
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

DEMO_USERS = [
    {
        'username': 'superadmin',
        'email': 'superadmin@kisan.gov.in',
        'password': 'Admin@1234',
        'role': 'SUPER_ADMIN',
        'first_name': 'Super',
        'last_name': 'Admin',
        'is_staff': True,
        'is_superuser': True,
        'state': 'Delhi',
        'district': 'New Delhi',
    },
    {
        'username': 'state_admin_mh',
        'email': 'stateadmin.mh@kisan.gov.in',
        'password': 'State@1234',
        'role': 'STATE_ADMIN',
        'first_name': 'Prakash',
        'last_name': 'Sharma',
        'state': 'Maharashtra',
        'district': 'Mumbai',
    },
    {
        'username': 'district_admin_nashik',
        'email': 'district.nashik@kisan.gov.in',
        'password': 'District@1234',
        'role': 'DISTRICT_ADMIN',
        'first_name': 'Anita',
        'last_name': 'Patil',
        'state': 'Maharashtra',
        'district': 'Nashik',
    },
    {
        'username': 'provider1',
        'email': 'provider1@kisan.edu.in',
        'password': 'Provider@1234',
        'role': 'PROVIDER',
        'first_name': 'Rajesh',
        'last_name': 'Kumar',
        'state': 'Punjab',
        'district': 'Ludhiana',
    },
    {
        'username': 'farmer1',
        'email': 'farmer1@kisan.gov.in',
        'password': 'password123',
        'role': 'FARMER',
        'first_name': 'Ramesh',
        'last_name': 'Yadav',
        'state': 'Maharashtra',
        'district': 'Nashik',
        'phone': '+91 98765 43210',
    },
]


class Command(BaseCommand):
    help = 'Create all demo users for the Kisan Udyan platform'

    def handle(self, *args, **options):
        created = 0
        skipped = 0

        for user_data in DEMO_USERS:
            username = user_data['username']
            if User.objects.filter(username=username).exists():
                self.stdout.write(self.style.WARNING(f'  SKIP  {username} (already exists)'))
                skipped += 1
                continue

            is_staff = user_data.pop('is_staff', False)
            is_superuser = user_data.pop('is_superuser', False)
            password = user_data.pop('password')

            user = User(**user_data)
            user.is_staff = is_staff
            user.is_superuser = is_superuser
            user.set_password(password)
            user.save()

            self.stdout.write(self.style.SUCCESS(f'  [OK] Created: {username} ({user_data["role"]})'))
            created += 1

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'Done! Created {created} users, skipped {skipped} existing users.'
        ))
        self.stdout.write('')
        self.stdout.write('Login Credentials:')
        self.stdout.write('  superadmin         / Admin@1234      (SUPER_ADMIN - full access)')
        self.stdout.write('  state_admin_mh     / State@1234      (STATE_ADMIN)')
        self.stdout.write('  district_admin_... / District@1234   (DISTRICT_ADMIN)')
        self.stdout.write('  provider1          / Provider@1234   (PROVIDER)')
        self.stdout.write('  farmer1            / password123     (FARMER)')
