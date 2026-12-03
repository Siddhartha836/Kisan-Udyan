import pandas as pd
import numpy as np

def preprocess_features(df):
    """
    Standard preprocessing & feature encoding pipeline.
    """
    df_encoded = pd.get_dummies(df, columns=['crop', 'district', 'education'], drop_first=True)
    return df_encoded
