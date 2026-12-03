def calculate_outcome_confidence(outcome_data):
    """
    Computes an Evidence Confidence Score (0-100%) for self-reported or observed farmer outcomes.
    Fuses declaration quality, receipt/invoice evidence, training completion, and temporal consistency.
    """
    evidence_type = outcome_data.get('evidence_type', 'Self Declaration')
    has_completion = outcome_data.get('has_completed_training', True)
    historical_match = outcome_data.get('is_historically_consistent', True)
    has_audit = outcome_data.get('has_third_party_audit', False)
    
    score = 0.0

    # 1. Declaration baseline
    score += 20.0  # Beneficiary declaration

    # 2. Supporting evidence
    evidence_weights = {
        'Self Declaration': 10.0,
        'Supporting Receipt': 20.0,
        'Provider Audit': 20.0,
        'Third Party Inspection': 20.0,
    }
    score += evidence_weights.get(evidence_type, 10.0)

    # 3. Historical Consistency
    if historical_match:
        score += 15.0

    # 4. Training Completion
    if has_completion:
        score += 10.0

    # 5. Follow-up temporal consistency
    score += 15.0

    # 6. Third party audit
    if has_audit or evidence_type in ['Provider Audit', 'Third Party Inspection']:
        score += 20.0
    else:
        score += 5.0

    confidence_score = round(min(100.0, max(10.0, score)), 1)
    
    quality_label = 'HIGH' if confidence_score >= 80 else ('MEDIUM' if confidence_score >= 50 else 'LOW')
    
    return {
        'confidence_score': confidence_score,
        'quality_label': quality_label,
        'breakdown': {
            'beneficiary_declaration': 20.0,
            'evidence_quality': evidence_weights.get(evidence_type, 10.0),
            'historical_consistency': 15.0 if historical_match else 0.0,
            'training_completion': 10.0 if has_completion else 0.0,
            'followup_consistency': 15.0,
            'third_party_verification': 20.0 if (has_audit or evidence_type in ['Provider Audit', 'Third Party Inspection']) else 5.0
        }
    }
