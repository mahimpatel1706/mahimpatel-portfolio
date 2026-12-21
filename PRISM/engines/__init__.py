"""PRISM v1 Quantitative-Fundamental Engines Package.

Modules:
    router: Law 2 hard sector routing (BFSI vs. Non-Financial) and Law 1
        consolidated-vs-standalone opacity reconciliation.
    forensics_indas: Organ 1A non-financial Ind-AS forensic suite (IND-M-Score,
        7 detectors, weighted score, 3 circuit-breaker veto caps).
    forensics_bfsi: Organ 1B 6-factor Bank & NBFC balance-sheet audit.
    concall_nlp: Organ 2 PyMuPDF transcript decomposition, Pydantic Say-Do
        claim extraction, CARO 2020 parser, and Core Operating PBT decoder.
    valuation_stoch: Organ 3 Ke_IND hurdle rate, Brentq Reverse-DCF (plus BFSI
        Residual Income override), and 10,000-path Ornstein-Uhlenbeck Monte Carlo.
    vpin_flow: Organ 4 split-invariant Rupee VPT, Student-t BVC-VPIN, FFAV,
        and 4-Quadrant Alpha Matrix classification.
"""

__version__ = "1.0.0"

__all__ = [
    "router",
    "forensics_indas",
    "forensics_bfsi",
    "concall_nlp",
    "valuation_stoch",
    "vpin_flow",
]
