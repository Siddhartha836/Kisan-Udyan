"""
Management command: seed_farmers_v2
Copies legacy api.models.Farmer data into farmers.models.Farmer for v2 API compatibility.
Also seeds Skills master data.
Usage: python manage.py seed_farmers_v2
"""
from django.core.management.base import BaseCommand
from api.models import Farmer as LegacyFarmer
from farmers.models import Farmer as FarmerV2
from skills.models import Skill


SKILLS_DATA = [
    {'code': 'SMART_IRR', 'name': 'Smart Drip & Fertigation System', 'category': 'Smart Irrigation',
     'description': 'Automated drip irrigation, soil moisture sensing and fertigation scheduling.', 'benchmark_score': 75},
    {'code': 'DIG_AGRI', 'name': 'Digital Agriculture & IoT Sensors', 'category': 'Digital Agriculture',
     'description': 'Sensor-based monitoring, weather forecasting & mobile apps.', 'benchmark_score': 70},
    {'code': 'POST_HARV', 'name': 'Post-Harvest Cold Storage & Logistics', 'category': 'Post-Harvest Management',
     'description': 'Cold chain management, grading, sorting and primary processing.', 'benchmark_score': 75},
    {'code': 'ORG_FARM', 'name': 'Organic Farming & Certification', 'category': 'Organic Farming',
     'description': 'Organic composting, soil health cards & biological pest control.', 'benchmark_score': 65},
    {'code': 'FARM_MACH', 'name': 'Farm Machinery & Equipment Operation', 'category': 'Farm Machinery',
     'description': 'Modern farming equipment operation and basic maintenance.', 'benchmark_score': 70},
    {'code': 'DIG_MKT', 'name': 'Digital Marketing & e-NAM Trading', 'category': 'Digital Marketing',
     'description': 'Online commodity trading, direct B2B marketing & FPO sales via e-NAM.', 'benchmark_score': 65},
    {'code': 'FOOD_PROC', 'name': 'Food Processing & Value Addition', 'category': 'Food Processing',
     'description': 'Basic food processing, packaging, and value-chain addition.', 'benchmark_score': 70},
]


class Command(BaseCommand):
    help = 'Seed farmers.models.Farmer from legacy api.models.Farmer data, and seed Skill master'

    def handle(self, *args, **options):
        # ─── 1. Seed Skills Master ────────────────────────────────────
        self.stdout.write('Seeding Skill Master...')
        for s_data in SKILLS_DATA:
            skill, created = Skill.objects.update_or_create(
                code=s_data['code'],
                defaults={k: v for k, v in s_data.items() if k != 'code'}
            )
            status = '[CREATED]' if created else '[EXISTS]'
            self.stdout.write(f'  {status} {skill.name}')

        # ─── 2. Sync Farmers from legacy model ─────────────────────────
        self.stdout.write('')
        self.stdout.write('Syncing Farmers from legacy API model...')

        legacy_farmers = LegacyFarmer.objects.all()
        if not legacy_farmers.exists():
            self.stdout.write(self.style.WARNING('  No legacy farmers found. Run seed_data.py first.'))
            return

        created_count = 0
        skipped_count = 0

        for lf in legacy_farmers:
            if FarmerV2.objects.filter(farmer_id=lf.farmer_id).exists():
                skipped_count += 1
                continue

            FarmerV2.objects.create(
                farmer_id=lf.farmer_id,
                name=lf.name,
                age=lf.age,
                gender=lf.gender,
                education=lf.education,
                state=lf.state,
                district=lf.district,
                block='Central',
                village='Gram',
                land_size=lf.land_size,
                primary_crop=lf.crop,
                irrigation_type=lf.irrigation_type,
                production_tonnes=lf.production_tonnes,
                current_income=lf.current_income,
                occupation='Agriculture',
                tech_adoption_score=lf.tech_adoption_score,
                cluster_group=lf.cluster_group or 'Cluster D',
            )
            created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'\nDone! Synced {created_count} farmers, skipped {skipped_count} existing.'
        ))
        self.stdout.write(self.style.SUCCESS(
            f'Total farmers.Farmer records: {FarmerV2.objects.count()}'
        ))
        self.stdout.write(self.style.SUCCESS(
            f'Total skills.Skill records: {Skill.objects.count()}'
        ))
