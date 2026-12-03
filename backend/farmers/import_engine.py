import pandas as pd
import numpy as np
import io
from .models import Farmer

STATE_CODES = {
    'MAHARASHTRA': 'MH',
    'PUNJAB': 'PB',
    'KARNATAKA': 'KA',
    'UTTAR PRADESH': 'UP',
    'GUJARAT': 'GJ',
    'ODISHA': 'OD',
    'MADHYA PRADESH': 'MP',
    'RAJASTHAN': 'RJ',
}

DIST_CODES = {
    'NASHIK': 'NAS',
    'PUNE': 'PUN',
    'AHMEDNAGAR': 'AHM',
    'LUDHIANA': 'LUD',
    'BHATINDA': 'BTI',
    'KOLAR': 'KOL',
    'BELAGAVI': 'BEL',
    'VARANASI': 'VAR',
    'MEERUT': 'MEE',
    'RAJKOT': 'RAJ',
}

def generate_farmer_id(state_name, dist_name, index_num):
    st_code = STATE_CODES.get(str(state_name).upper().strip(), 'XX')
    dt_code = DIST_CODES.get(str(dist_name).upper().strip(), str(dist_name).upper().strip()[:3])
    return f"KS-{st_code}-{dt_code}-{index_num:06d}"

def process_and_validate_dataset(file_obj):
    """
    Data engineering pipeline: Parse -> Validate -> Clean -> Generate ID -> Quality Metrics -> Preview
    """
    try:
        if file_obj.name.endswith('.csv'):
            df = pd.read_csv(file_obj)
        elif file_obj.name.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(file_obj)
        else:
            return {'error': 'Unsupported file format. Please upload CSV or Excel file.'}
    except Exception as e:
        return {'error': f'Failed to parse file: {str(e)}'}

    total_records = len(df)
    if total_records == 0:
        return {'error': 'Dataset file is empty.'}

    # Normalize column names
    df.columns = [c.strip().lower().replace(' ', '_') for c in df.columns]

    # Map column aliases
    alias_map = {
        'crop': 'primary_crop',
        'current_income': 'income',
        'annual_income': 'income',
        'land': 'land_size',
    }
    df.rename(columns=alias_map, inplace=True)

    required_cols = ['name', 'age', 'state', 'district', 'primary_crop', 'income', 'land_size']
    missing_cols = [c for c in required_cols if c not in df.columns]
    if missing_cols:
        return {'error': f'Missing required columns: {", ".join(missing_cols)}'}

    # Track Quality Telemetry
    missing_val_count = int(df[required_cols].isnull().sum().sum())
    
    # Cleaning pipeline: Impute missing values & handle types
    df['name'] = df['name'].fillna('Unknown Farmer').astype(str).str.strip()
    df['age'] = pd.to_numeric(df['age'], errors='coerce').fillna(38).astype(int)
    df['gender'] = df.get('gender', pd.Series(['Male'] * total_records)).fillna('Male').astype(str)
    df['education'] = df.get('education', pd.Series(['Secondary'] * total_records)).fillna('Secondary').astype(str)
    
    df['state'] = df['state'].fillna('Maharashtra').astype(str).str.strip()
    df['district'] = df['district'].fillna('Nashik').astype(str).str.strip()
    df['block'] = df.get('block', pd.Series(['Central'] * total_records)).fillna('Central').astype(str)
    df['village'] = df.get('village', pd.Series(['Gram'] * total_records)).fillna('Gram').astype(str)

    df['primary_crop'] = df['primary_crop'].fillna('Wheat').astype(str).str.strip()
    df['income'] = pd.to_numeric(df['income'], errors='coerce').fillna(180000.0)
    df['land_size'] = pd.to_numeric(df['land_size'], errors='coerce').fillna(2.5)

    # Detect duplicates & invalid records
    duplicates_count = int(df.duplicated(subset=['name', 'state', 'district', 'primary_crop']).sum())
    df_clean = df.drop_duplicates(subset=['name', 'state', 'district', 'primary_crop']).copy()

    # Rule checks
    invalid_mask = (df_clean['income'] <= 0) | (df_clean['land_size'] <= 0) | (df_clean['age'] < 18) | (df_clean['age'] > 95)
    invalid_records_count = int(invalid_mask.sum())
    valid_records_count = len(df_clean) - invalid_records_count

    # Fix invalid values
    df_clean['income'] = df_clean['income'].apply(lambda x: max(50000.0, float(x)))
    df_clean['land_size'] = df_clean['land_size'].apply(lambda x: max(0.5, float(x)))
    df_clean['age'] = df_clean['age'].apply(lambda x: max(18, min(85, int(x))))

    # Generate Standardized Farmer IDs
    existing_count = Farmer.objects.count()
    farmer_ids = []
    for idx, row in enumerate(df_clean.itertuples(), start=existing_count + 1):
        fid = generate_farmer_id(row.state, row.district, idx)
        farmer_ids.append(fid)
    df_clean['farmer_id'] = farmer_ids

    quality_score = round(((valid_records_count) / max(1, total_records)) * 100, 1)

    preview_rows = df_clean.head(15).to_dict(orient='records')

    return {
        'total_records': total_records,
        'valid_records_count': valid_records_count,
        'invalid_records_count': invalid_records_count,
        'duplicates_count': duplicates_count,
        'missing_values_count': missing_val_count,
        'quality_score_pct': quality_score,
        'preview_rows': preview_rows,
        'cleaned_dataframe_records': df_clean.to_dict(orient='records')
    }

def commit_cleaned_dataset_to_db(records_list):
    """
    Inserts cleaned dataset records into database table.
    """
    created_farmers = []
    for r in records_list:
        f, created = Farmer.objects.update_or_create(
            farmer_id=r['farmer_id'],
            defaults={
                'name': r['name'],
                'age': r['age'],
                'gender': r.get('gender', 'Male'),
                'education': r.get('education', 'Secondary'),
                'state': r['state'],
                'district': r['district'],
                'block': r.get('block', 'Central'),
                'village': r.get('village', 'Gram'),
                'land_size': r['land_size'],
                'primary_crop': r['primary_crop'],
                'current_income': r['income'],
                'occupation': r.get('occupation', 'Agriculture'),
                'irrigation_type': r.get('irrigation_type', 'Traditional'),
                'tech_adoption_score': float(r.get('tech_adoption_score', 55.0))
            }
        )
        created_farmers.append(f)

    return len(created_farmers)
