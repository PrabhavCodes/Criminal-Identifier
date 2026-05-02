import json
import os
import random

INPUT_PATH = r"C:\Users\prabh\code\CrimeSuspect\ComparisonModel\extract_and_gen\images_metadata_keys_fixed.json"
OUTPUT_PATH = r"C:\Users\prabh\code\CrimeSuspect\ComparisonModel\extract_and_gen\images_metadata_keys_fixed_with_area.json"

# US State Abbreviation → Full Name
STATE_MAP = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas",
    "CA": "California", "CO": "Colorado", "CT": "Connecticut", "DE": "Delaware",
    "FL": "Florida", "GA": "Georgia", "HI": "Hawaii", "ID": "Idaho",
    "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
    "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland",
    "MA": "Massachusetts", "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi",
    "MO": "Missouri", "MT": "Montana", "NE": "Nebraska", "NV": "Nevada",
    "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico", "NY": "New York",
    "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
    "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina",
    "SD": "South Dakota", "TN": "Tennessee", "TX": "Texas", "UT": "Utah",
    "VT": "Vermont", "VA": "Virginia", "WA": "Washington", "WV": "West Virginia",
    "WI": "Wisconsin", "WY": "Wyoming"
}

def parse_address(address: str):
    """
    Example:
    "9034 Rowland Point, Ericview, WV 62757"
    Extract:
    region = Ericview
    state_code = WV
    """
    parts = [p.strip() for p in address.split(",")]
    if len(parts) < 3:
        return None, None

    region = parts[1]
    last_parts = parts[2].split()

    if len(last_parts) < 2:
        return None, region

    state_code = last_parts[0]
    return state_code, region

def random_pincode():
    """Generate 500xxx pincode"""
    return f"500{random.randint(0, 999):03d}"

def main():
    with open(INPUT_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    records = data if isinstance(data, list) else [data]

    for rec in records:
        address = rec.get("address", "")
        state_code, region = parse_address(address)

        # Convert abbreviation to full name
        full_state = STATE_MAP.get(state_code, state_code or "")

        rec["state"] = full_state
        rec["region"] = region or ""
        rec["pincode"] = random_pincode()

        # Optional: remove original address
        # rec.pop("address", None)

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2, ensure_ascii=False)

    print(f"Updated file written → {OUTPUT_PATH}")

if __name__ == "__main__":
    main()
