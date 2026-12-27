import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { apiFetch } from "../api/auth";
import { toast } from "sonner";

interface AddStockProps {
    tyre_id: string;
    locations: string[];
    updateStock: () => void;
};

interface AddStockFormValues {
    location_amount: Record<string,string>;
    cost_price: string;
};

interface AddStockRequest {
    location_amount: Record<string,number>;
    cost_price: number;
}

interface AddStockResult {
    make: string;
    model: string;
    width: number;
    aspect_ratio: number;
    rim: number;
    speed_rating: string;
    cost_price: string;
    total_stock: number;
}

export function AddStockForm({tyre_id, locations, updateStock}: AddStockProps) {
    const [ error, setError ] = useState("");
    const [ submitting, setSubmitting ] = useState(false);
    const [ formValues, setFormValues ] = useState<AddStockFormValues>({location_amount: {}, cost_price: ""});

    const handleChange = (e:ChangeEvent<HTMLInputElement>) => {
        const { name, value }  = e.target;
        if( name === "cost_price" ) {
            setFormValues( prev => ({...prev, cost_price : value}));
        }
        else {
            setFormValues( prev => ({...prev, location_amount : {...prev.location_amount, [name]: value}}));
        }
    };

    const handleAddStock = async (e:SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        const cleanPayload: AddStockRequest = {
            cost_price : Number(formValues.cost_price),
            location_amount: Object.fromEntries(
                Object.entries(formValues.location_amount).filter(([,v]) => v !== "").map( ([k,v]) => [k,Number(v)])
            )
        };

        try {
            if (Object.keys(cleanPayload.location_amount).length === 0) {
                setError("Enter a quantity for at least one location");
                return;
            }
            const payload = JSON.stringify(cleanPayload);
            const res = await apiFetch(`/api/tyre/add-stock/${tyre_id}`, {
                method : "PATCH",
                headers: { "Content-Type" : "application/json"},
                body: payload
            });
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Stock addition failed please try again")
                return
            }
            const data:AddStockResult = await res.json();
            const { total_stock, make, model} = data;
            toast.success("Stock Added", {
                description: `${total_stock} ${make} ${model} currently in stock`
            });
            updateStock();
            setFormValues({location_amount: {}, cost_price: ""});
        }
        catch {
            setError("Something went wrong, please try again");
        }
        finally {
            setSubmitting(false);
        }
    };
    return (
        <>
        <form onSubmit={handleAddStock}>
            {
                locations.map( (loc) => {
                    return (
                <div key={loc}>
                    <label htmlFor={loc}>{loc[0].toUpperCase() + loc.slice(1)}</label>
                    <input name={loc} id={loc} type="number" min="1" step="1" placeholder="20..." value={formValues.location_amount[loc]?? ""} onChange={handleChange} />
                </div>
                )})
            }

            <div>
                <label htmlFor="cost_price">Cost Price</label>
                <input required name="cost_price" id="cost_price" type="number" step="0.01" min="0.01" placeholder="24.99" value={formValues.cost_price} onChange={handleChange} />
            </div>
            <button disabled={submitting} type="submit">{submitting ? "Processing" : "Add Stock"}</button>
        </form>
        {error && <p>{error}</p>}
        </>
    )
}