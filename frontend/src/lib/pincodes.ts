export const INDIAN_STATES = [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Lakshadweep",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
];

export type PincodePlace = { city: string; state: string };

let placesPromise: Promise<Map<number, PincodePlace>> | null = null;

/**
 * pincodes.json is { state: { city: "<codes>" } }. Codes are sorted and stored in hex,
 * each as the difference from the one before it, which keeps the download under 20 KB.
 * Built from India Post office lists (npm: india-pincode, indian-pincodes; both MIT).
 */
function loadPlaces() {
    if (!placesPromise) {
        placesPromise = import("@/data/pincodes.json")
            .then((module) => {
                const places = new Map<number, PincodePlace>();
                const data = module.default as Record<string, Record<string, string>>;
                for (const [state, cities] of Object.entries(data)) {
                    for (const [city, codes] of Object.entries(cities)) {
                        let pincode = 0;
                        for (const step of codes.split(" ")) {
                            pincode += parseInt(step, 16);
                            places.set(pincode, { city, state });
                        }
                    }
                }
                return places;
            })
            .catch((error) => {
                placesPromise = null;
                throw error;
            });
    }
    return placesPromise;
}

export const isPincode = (value: string) => /^[1-9][0-9]{5}$/.test(value);

export async function findPincode(value: string): Promise<PincodePlace | undefined> {
    return (await loadPlaces()).get(Number(value));
}
