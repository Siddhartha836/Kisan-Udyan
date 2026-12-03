import os
import django
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kisan_udyan.settings')
django.setup()

from api.models import Farmer, Skill, FarmerSkill, TrainingProgram, Enrollment, LongitudinalOutcome

def seed_database():
    print("Clearing existing data...")
    LongitudinalOutcome.objects.all().delete()
    Enrollment.objects.all().delete()
    FarmerSkill.objects.all().delete()
    TrainingProgram.objects.all().delete()
    Skill.objects.all().delete()
    Farmer.objects.all().delete()

    print("Creating Skills...")
    skills_data = [
        ('DIG_AGRI', 'Digital Agriculture & IoT Sensors', 'Digital Agriculture', 'Sensor based monitoring, weather forecasting & mobile apps'),
        ('POST_HARV', 'Post-Harvest Cold Storage & Logistics', 'Post-Harvest Management', 'Cold chain management, grading, sorting and primary processing'),
        ('SMART_IRR', 'Smart Drip & Fertigation System', 'Smart Irrigation', 'Automated drip irrigation, soil moisture sensing and fertigation'),
        ('MKT_ACCESS', 'Direct Digital Market & e-NAM Trading', 'Market Access', 'Online commodity trading, direct B2B marketing & FPO sales'),
        ('EXP_QUAL', 'GlobalGAP Export Compliance & Standards', 'Export Standards', 'Phytosanitary certification, pesticide residue limits & export standards'),
        ('BASIC_FARM', 'Integrated Pest & Soil Fertility Management', 'Basic Farming', 'Organic composting, soil health cards & biological pest control'),
    ]

    skills_dict = {}
    for code, name, category, desc in skills_data:
        s = Skill.objects.create(code=code, name=name, category=category, description=desc)
        skills_dict[category] = s

    print("Creating Training Programs...")
    programs_data = [
        ('TRN-101', 'Smart Drip & Sensor Irrigation Masterclass', 'Smart Irrigation', 'Grapes, Sugarcane, Vegetables, Rice', 4, 'National Institute of Agricultural Extension', 2500.0, 2.4),
        ('TRN-102', 'Post-Harvest Management & Cold Chain Logistics', 'Post-Harvest Management', 'Grapes, Vegetables, Cotton', 6, 'State Agricultural University - Nashik', 3500.0, 2.8),
        ('TRN-103', 'Digital Ag-Tech & Mobile Market Access (e-NAM)', 'Digital Agriculture', 'All', 3, 'Agri-Tech Knowledge Foundation', 1800.0, 2.1),
        ('TRN-104', 'GlobalGAP Export Standards & Quality Certification', 'Export Standards', 'Grapes, Vegetables', 8, 'Indian Institute of Horticultural Research', 4500.0, 3.2),
        ('TRN-105', 'Direct FPO Marketing & e-Commerce Sales', 'Market Access', 'Wheat, Rice, Cotton, Sugarcane', 4, 'Rural Livelihood Mission', 2000.0, 2.3),
        ('TRN-106', 'Climate-Resilient Basic Soil & Water Conservation', 'Basic Farming', 'All', 2, 'Krishi Vigyan Kendra (KVK)', 1200.0, 1.8),
    ]

    programs_list = []
    for code, title, cat, target, wks, prov, cost, roi in programs_data:
        p = TrainingProgram.objects.create(
            code=code, title=title, category=cat, target_crop=target,
            duration_weeks=wks, provider_name=prov, cost_per_farmer=cost, historical_roi_multiplier=roi
        )
        programs_list.append(p)

    print("Creating 60 State-wise Indian Farmers...")
    locations = [
        ('Maharashtra', 'Nashik', 'Grapes'),
        ('Maharashtra', 'Pune', 'Vegetables'),
        ('Maharashtra', 'Ahmednagar', 'Sugarcane'),
        ('Punjab', 'Ludhiana', 'Wheat'),
        ('Punjab', 'Bhatinda', 'Cotton'),
        ('Karnataka', 'Kolar', 'Vegetables'),
        ('Karnataka', 'Belagavi', 'Sugarcane'),
        ('Uttar Pradesh', 'Varanasi', 'Rice'),
        ('Uttar Pradesh', 'Meerut', 'Wheat'),
        ('Gujarat', 'Rajkot', 'Cotton'),
    ]

    names_male = ['Ramesh Patil', 'Suresh Kumar', 'Gurpreet Singh', 'Venkatesh Rao', 'Vijay Sharma', 'Harpreet Dhillon', 'Pravin Pawar', 'Mahesh Deshmukh', 'Rajendra Verma', 'Sunil Patel']
    names_female = ['Sunita Patil', 'Lakshmi Gowda', 'Manjeet Kaur', 'Anita Sharma', 'Sujata Deshmukh', 'Pooja Verma', 'Rekha Patel']

    farmers_list = []
    
    # Specific highlighted farmer F10482 as mentioned in prompt example
    f_special = Farmer.objects.create(
        farmer_id='F10482',
        name='Ramesh Patil',
        age=37,
        gender='Male',
        education='Secondary',
        state='Maharashtra',
        district='Nashik',
        land_size=3.2,
        crop='Grapes',
        irrigation_type='Traditional',
        production_tonnes=18.5,
        current_income=210000.0,
        tech_adoption_score=42.0,
        cluster_group='Cluster A'
    )
    farmers_list.append(f_special)

    # Seed remaining 59 farmers
    for i in range(1, 60):
        f_id = f"F{10482 + i}"
        is_female = random.random() < 0.25
        name = random.choice(names_female if is_female else names_male) + f" ({i})"
        gender = 'Female' if is_female else 'Male'
        state, dist, crop = random.choice(locations)
        land = round(random.uniform(1.2, 10.5), 1)
        income = round(random.uniform(95000.0, 480000.0), -3)
        tech = round(random.uniform(25.0, 85.0), 1)
        edu = random.choice(['Primary', 'Secondary', 'Higher Secondary', 'Graduate'])
        
        f = Farmer.objects.create(
            farmer_id=f_id,
            name=name,
            age=random.randint(24, 62),
            gender=gender,
            education=edu,
            state=state,
            district=dist,
            land_size=land,
            crop=crop,
            irrigation_type=random.choice(['Traditional', 'Drip', 'Canal']),
            production_tonnes=round(land * random.uniform(4.0, 9.0), 1),
            current_income=income,
            tech_adoption_score=tech,
        )
        farmers_list.append(f)

    print("Assigning Skills, Enrollments and Longitudinal Outcomes...")
    for f in farmers_list:
        # Assign 2-4 skills
        assigned_skills = random.sample(list(skills_dict.values()), random.randint(2, 4))
        for s in assigned_skills:
            prof = random.randint(2, 8) if f.tech_adoption_score > 60 else random.randint(1, 4)
            FarmerSkill.objects.create(farmer=f, skill=s, proficiency_level=prof, certified=random.choice([True, False]))

        # Assign 1-2 enrollments & outcomes
        prog = random.choice(programs_list)
        enr = Enrollment.objects.create(farmer=f, program=prog, status='Completed')

        # Longitudinal Outcomes for 1M, 3M, 6M
        inc_boost = f.current_income * (random.uniform(0.10, 0.25))
        LongitudinalOutcome.objects.create(
            farmer=f, program=prog, checkpoint='1M',
            income_after=round(f.current_income + (inc_boost * 0.4), 2),
            skill_adoption_pct=round(random.uniform(50.0, 70.0), 1),
            self_employed=True,
            evidence_type='Self Declaration',
            confidence_score=72.5
        )
        LongitudinalOutcome.objects.create(
            farmer=f, program=prog, checkpoint='6M',
            income_after=round(f.current_income + inc_boost, 2),
            skill_adoption_pct=round(random.uniform(70.0, 90.0), 1),
            self_employed=True,
            evidence_type=random.choice(['Supporting Receipt', 'Provider Audit', 'Third Party Inspection']),
            confidence_score=round(random.uniform(82.0, 96.0), 1)
        )

    print(f"Successfully seeded {Farmer.objects.count()} Farmers, {Skill.objects.count()} Skills, {TrainingProgram.objects.count()} Training Programs, and {LongitudinalOutcome.objects.count()} Outcomes!")

if __name__ == '__main__':
    seed_database()
