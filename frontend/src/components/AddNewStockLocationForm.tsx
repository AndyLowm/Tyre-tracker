import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { apiFetch } from "../api/auth";
import { toast } from "sonner";


interface AddNewStockLocationProps {
    tyre_id: string;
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

export function AddNewStockLocationForm( {tyre_id, updateStock}: AddNewStockLocationProps) {
    const [ error, setError ] = useState("");
    const [ submitting, setSubmitting ] = useState(false);
    const [ formValues, setFormValues ] = useState<AddStockFormValues>({location_amount: {}, cost_price: ""});

    const handleSubmit = async (e:SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        const invalidFormData = (
            Object.keys(formValues.location_amount)[0].trim() === "" ||
            Object.values(formValues.location_amount)[0].trim() === "" ||
            formValues.cost_price.trim() === "" 
        );

        try{
            if(invalidFormData) {
                setError("Please fill in all form fields");
                return
            }
            const payload: AddStockRequest = Object.fromEntries(
                Object.entries(formValues).map( ([k,v]) => {
                    if(k === "location_amount") {
                        return [k,
                            Object.fromEntries( Object.entries(v).map( ([loc, amount]) => [loc, Number(amount)] ) )
                        ]
                    }
                    else {
                        // cost_price number conversion
                        return [k, Number(v)]
                    }
                })
            );
            const res = await apiFetch(`/api/tyre/add-stock/${tyre_id}`, {
                method : "PATCH",
                headers: { "Content-Type" : "application/json"},
                body: JSON.stringify(payload)
            });
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Failed to create new stock location, please try again")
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

    const handleChange = (e:ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if(name === "new-stock-location") {
            setFormValues( prev => ({ ...prev, location_amount : {[value] : Object.values(prev.location_amount)[0]?? ""} }) );
        }
        else if(name === "new-tyre-quantity") {
            setFormValues( prev => ({ ...prev, location_amount : { [Object.keys(prev.location_amount)[0]?? ""] : value } }) );
        }
        else {
            setFormValues( prev => ({ ...prev, cost_price: value }) );
        }
    };
    return (
        <>
        <div id="add-new-stock-location-form-container">
            <h2>Create New Stock Location</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="new-stock-location">Stock Location</label>
                    <input required value={Object.keys(formValues.location_amount)[0]?? ""} onChange={handleChange} id="new-stock-location" name="new-stock-location" placeholder="Unit2" type="text" />
                </div>
                <div>
                    <label htmlFor="new-tyre-quantity">Tyre Quantity</label>
                    <input required value={Object.values(formValues.location_amount)[0]?? ""} onChange={handleChange} id="new-tyre-quantity" name="new-tyre-quantity" placeholder="10" min="1" step="1" type="number" />
                </div>
                <div>
                    <label htmlFor="new-location-cost-price">Cost Price</label>
                    <input required value={formValues.cost_price} onChange={handleChange} id="new-location-cost-price" name="new-location-cost-price" placeholder="24.99" step="0.01" min="0.01" type="number" />
                </div>
                <button type="submit" disabled={submitting}>{submitting ? "processing" : "Add New Location"}</button>
            </form>
        </div>
        {error && <p>{error}</p>}
        </>
    )
}