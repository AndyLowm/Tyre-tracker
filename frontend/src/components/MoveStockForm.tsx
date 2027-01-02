import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { apiFetch } from "../api/auth";
import { toast } from "sonner";

interface MoveStockFormProps {
    tyre_id: string;
    locations: string[];
    updateStock: ()=> void;
};

interface StockMoveRequest {
    from_loc: string;
    to_loc: string;
    amount: number;
}

export function MoveStockForm ({tyre_id, locations, updateStock}: MoveStockFormProps) {
    const [submitting,setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [fromSelected,setFromSelected] = useState("");
    const [toSelected,setToSelected] = useState("");
    const [moveQuantity,setMoveQuantity] = useState("");

    const handleSubmit = async (e:SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            const sameValue = fromSelected === toSelected;
            const invalidData = [fromSelected, toSelected].includes("");
            const zeroQuantity = Number(moveQuantity) < 1;
            if(sameValue || invalidData || zeroQuantity) {
                if(zeroQuantity) {
                    setError("Please enter tyre quantity to move");
                    return
                }
                setError("Please select different locations");
                return
            }
            const payload: StockMoveRequest= {
                from_loc: fromSelected,
                to_loc: toSelected,
                amount: Number(moveQuantity)
            };
            const res = await apiFetch(
                `/api/tyre/move-stock/${tyre_id}`, {
                    method: "PATCH",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify(payload)
                }
            );
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail ===  "string" ? data.detail : "Move stock failed please try again");
                return
            }
            toast.success(
                "Stock Moved Successfully", {
                    description: `${payload.amount} ${payload.amount < 2 ? "tyre":"tyres"} moved from ${fromSelected} to ${toSelected}`
                }
            );
            updateStock();
            setFromSelected("");
            setToSelected("");
            setMoveQuantity("");
        }
        catch {
            setError("Move stock failed please try again");
        }
        finally {
            setSubmitting(false);
        }
    }
    const handleChange = (e:ChangeEvent<HTMLSelectElement>) => {
        const {name,value} = e.target;
        if(name === "from-location") {
            setFromSelected(value);
            return
        }
        setToSelected(value);
    };
    return (
        <div className="move-stock-form">
            <h2>Move Stock</h2>
            <form id="move-stock-form" onSubmit={handleSubmit}>
                <fieldset disabled={submitting || locations.length < 2}>
                <div>
                    <label htmlFor="from-location">From</label>
                    <select required value={fromSelected} onChange={handleChange} name="from-location" id="from-location">
                    <option value="" disabled>Select a location</option>
                        {
                            locations.map( (loc) => {
                                return <option 
                                key={`${loc}-op`} 
                                value={loc}
                                >{loc}</option>
                            } )
                        }
                    </select>
                </div>
                <div>
                    <label htmlFor="to-location">To</label>
                    <select required value={toSelected} onChange={handleChange} name="to-location" id="to-location">
                    <option value="" disabled>Select a location</option>
                        {
                            locations.map( (loc) => {
                                return <option 
                                key={`${loc}-op`} 
                                value={loc}
                                >{loc}</option>
                            } )
                        }
                    </select>
                </div>
                <div>
                    <label htmlFor="move-quantity">Quantity</label>
                    <input id="move-quantity" min="1" step="1" required name="move-quantity" value={moveQuantity} onChange={(e)=> setMoveQuantity(e.target.value)} placeholder="10" type="number" />
                </div>
                <button type="submit" disabled={submitting}>Move Stock</button>
                </fieldset>
            </form>
            {error && <p>{error}</p>}
        </div>
        
    )
}