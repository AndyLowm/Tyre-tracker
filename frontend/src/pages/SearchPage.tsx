import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { apiFetch } from "../api/auth";
import { Link } from "react-router";

interface TyreResult {
    tyre_id: number;
    make: string;
    model: string;
    width: number;
    aspect_ratio: number;
    rim: number;
    speed_rating: string;
    cost_price: string; // Decimal arrives as a string
}

export function SearchPage() {
    const [filters, setFilters] = useState({
        make: "",
        model: "",
        width: "",
        aspect_ratio: "",
        rim: "",
        speed_rating: ""
    });
    const [error, setError] = useState("");
    const [tyreData, setTyreData] = useState<TyreResult[]>([]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        const cleanedData: Record<string,string> = {};
        for(const [k,v] of Object.entries(filters)) {
            if(v.trim() !== "") {
                cleanedData[k] = v.trim();
            }
        };

        const params = new URLSearchParams(cleanedData);
        try {
            const res = await apiFetch(`/api/tyre/search-tyres?${params}`);
            if(!res.ok){
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Search failed")
                setTyreData([]);
                return
            }
            const tyreSearchList:TyreResult[] = await res.json();
            setTyreData(tyreSearchList);
        }
        catch {
            setError("Something went wrong, please try again");
            setTyreData([]);
        }
    };

    return (
        <>
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="make">Make</label>
                <input id="make" name="make" type="text" placeholder="Continental..." value={filters.make} onChange={handleChange} />
            </div>
            <div>
                <label htmlFor="model">Model</label>
                <input id="model" name="model" type="text" placeholder="PremiumContact 6..." value={filters.model} onChange={handleChange} />
            </div>
            <div>
                <label htmlFor="width">Width</label>
                <input id="width" name="width" type="number" min="1" placeholder="205" value={filters.width} onChange={handleChange} />
            </div>
            <div>
                <label htmlFor="aspect_ratio">Aspect ratio</label>
                <input id="aspect_ratio" name="aspect_ratio" type="number" min="1" placeholder="55" value={filters.aspect_ratio} onChange={handleChange} />
            </div>
            <div>
                <label htmlFor="rim">Rim</label>
                <input id="rim" name="rim" type="number" min="1" placeholder="16" value={filters.rim} onChange={handleChange} />
            </div>
            <div>
                <label htmlFor="speed_rating">Speed rating</label>
                <input id="speed_rating" name="speed_rating" type="text" placeholder="V" value={filters.speed_rating} onChange={handleChange} />
            </div>
            <button type="submit">Search</button>
        </form>
        {error && <p>{error}</p>}
        {tyreData.length > 0 &&
            <ul>
                {tyreData.map( tyre => 
                <li key={tyre.tyre_id}>
                    <p>{tyre.make} - {tyre.model}</p>
                    <p>{tyre.width}/{tyre.aspect_ratio} R{tyre.rim} {tyre.speed_rating} - £{tyre.cost_price}</p>
                    <Link to={`/tyre-stock/tyre/${tyre.tyre_id}`}>Check Stock</Link>
                </li>
            )}
            </ul>
        }
        </>
    )
}
