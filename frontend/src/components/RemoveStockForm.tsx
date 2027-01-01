import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { apiFetch } from "../api/auth";
import { toast } from "sonner";


interface RemoveStockFormProps {
    tyre_id: string;
    locations: string[];
    updateStock: () => void;
}

interface RemoveStockRequest {
    location_amount : Record<string,number>
}


export function RemoveStockForm ({tyre_id, locations, updateStock}:RemoveStockFormProps) {
    const EmptyFormValues: Record<string,string> = Object.fromEntries(locations.map( loc => [loc,""]));
    const [formValues, setFormValues] = useState(EmptyFormValues);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    
    const handleSubmit = async (e:SubmitEvent) => {
        setSubmitting(true);
        e.preventDefault();
        setError("");
        try{
            const invalidData = Object.entries(formValues).every( ([,amount]) => amount === "");
            if(invalidData) {
                setError("Please enter a value in one of the fields")
                return
            };
            const convertedFormValues: Record<string,number> = Object.fromEntries(
                Object.entries(formValues)
                .filter( ([,amount]) => amount !== "" )
                .map( ([loc,amount]) => [loc,Number(amount)])
            );

            const payload: RemoveStockRequest = {
                location_amount: convertedFormValues};

            const res =  await apiFetch(`/api/tyre/remove-stock/${tyre_id}`,{
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload)
            });
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Stock failed to be used, please try again")
                return
            }
            setFormValues(EmptyFormValues);
            toast.success(
                "Removed Stock", {
                    description : "Stock has successfully been updated"
                }
            )
            updateStock();
        }
        catch {
            setError("Something went wrong, please try again")
        }
        finally{
            setSubmitting(false);
        }
    };

    const handleChange = (e:ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormValues( (prev) => {return {...prev, [name]: value} } )
    };

    return (
        <div className="remove-stock-form">
            <h2>Use Stock</h2>
            <form onSubmit={handleSubmit}>
                {
                    locations.map((loc) => {
                        return (
                            <div key={`remove-${loc}`}>
                                <label htmlFor={`remove-${loc}`}>{loc[0].toUpperCase() + loc.slice(1)}</label>
                                <input id={`remove-${loc}`} name={loc} type="number" step="1" min="1" placeholder="3" value={formValues[loc] ?? ""} onChange={handleChange} />
                            </div>
                        )
                    })
                }
                <button disabled={submitting} type="submit">Submit</button>
            </form>
            {error && <p>{error}</p>}
        </div>
    )
}