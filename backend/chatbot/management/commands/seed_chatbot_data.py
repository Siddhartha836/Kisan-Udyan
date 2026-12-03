from django.core.management.base import BaseCommand
from chatbot.models import GovernmentScheme, CropKnowledge
from chatbot.ml_engine.nlp_assistant import GOVERNMENT_SCHEMES_KNOWLEDGE
from chatbot.ml_engine.crop_recommender import CROP_DETAILS

class Command(BaseCommand):
    help = 'Seeds Government Schemes and Crop Knowledge for Kisan AI Sahayak Chatbot'

    def handle(self, *args, **options):
        # 1. Seed Government Schemes
        schemes_count = 0
        for code, s in GOVERNMENT_SCHEMES_KNOWLEDGE.items():
            scheme, created = GovernmentScheme.objects.update_or_create(
                code=code,
                defaults={
                    'name': s['name'],
                    'category': s['category'],
                    'benefits': s['benefits'],
                    'eligibility_criteria': s['eligibility'],
                    'required_documents': '\n'.join(s['documents']),
                    'how_to_apply': '\n'.join(s['how_to_apply']),
                    'official_portal_url': s['portal_url'],
                    'helpline_number': s['helpline'],
                    'is_active': True
                }
            )
            schemes_count += 1

        # 2. Seed Crop Knowledge
        crop_count = 0
        for crop_name, details in CROP_DETAILS.items():
            crop, created = CropKnowledge.objects.update_or_create(
                crop_name=crop_name,
                defaults={
                    'category': 'Cereal' if crop_name in ['Rice', 'Wheat', 'Maize'] else (
                        'Pulses' if crop_name in ['Chickpea', 'Kidneybeans', 'Pigeonpeas', 'Mothbeans', 'Mungbean', 'Blackgram', 'Lentil'] else (
                            'Horticulture' if crop_name in ['Grapes', 'Pomegranate', 'Banana', 'Mango', 'Apple', 'Orange', 'Papaya', 'Watermelon', 'Muskmelon'] else 'Cash Crop'
                        )
                    ),
                    'season': details['season'],
                    'soil_type': details['soil'],
                    'msp_price_inr': details['msp'],
                    'water_requirement': 'High' if crop_name in ['Rice', 'Banana', 'Jute'] else ('Low' if crop_name in ['Mothbeans', 'Chickpea', 'Lentil'] else 'Moderate'),
                    'how_to_cultivate': f"Requires {details['soil']}. Typical yield is {details['yield_per_acre']}. Supported under MSP at ₹{details['msp']}/quintal."
                }
            )
            crop_count += 1

        self.stdout.write(self.style.SUCCESS(f"Successfully seeded {schemes_count} Government Schemes and {crop_count} Crop Knowledge records!"))
