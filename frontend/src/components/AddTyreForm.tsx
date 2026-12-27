import { useState, type ChangeEvent, type SubmitEvent } from "react"
import { apiFetch } from "../api/auth";
import { toast } from "sonner";

interface CreateTyreRequest {
    make: string;
    model: string;
    width: number;
    aspect_ratio: number;
    rim: number;
    speed_rating: string;
    cost_price: number;
    location_stock: Record<string,number>;
};

interface TyreFormValues {
    make: string;
    model: string;
    width: string;
    aspect_ratio: string;
    rim: string;
    speed_rating: string;
    cost_price: string;
    location: string;
    quantity: string;
}

interface TyreCreateResult {
    make: string;
    model: string;
    width: number;
    aspect_ratio: number;
    rim: number;
    speed_rating: string;
    tyre_id: number
    cost_price: string
    stock_total:number
};

const EMPTY_FORM = {
    make: "",
    model: "",
    width: "",
    aspect_ratio: "",
    rim: "",
    speed_rating: "",
    cost_price: "",
    location: "",
    quantity: ""
};

export function AddTyreForm () {
    const [ error, setError ] = useState("");
    const [ submitting, setSubmitting ] = useState(false);
    const [ tyreConfirm, setTyreConfirm ] = useState<TyreCreateResult | null>(null);
    const [ formValues, setFormValues ] = useState<TyreFormValues>(EMPTY_FORM);

    const handleChange = (e:ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormValues(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (e:SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setTyreConfirm(null);
        setError("");
        try {
            const invalidData = (Object.values(formValues)
            .map( (v:string) => v.trim())
            .some( (v:string) => v === "" )
        );
        if(invalidData) {
            setError("All form fields must be filled in");
            return
        }
        const {width, aspect_ratio, rim, cost_price, quantity, location, ...rest} = formValues;
        const payload: CreateTyreRequest = {
            width: Number(width), 
            aspect_ratio: Number(aspect_ratio), 
            rim: Number(rim), 
            cost_price: Number(cost_price), 
            "location_stock" : {[location] : Number(quantity)}, 
            ...rest
        }

        const res = await apiFetch(
            "/api/tyre/add-tyre", {
                method: "POST",
                headers: { "Content-Type": "application/json"},
                body: JSON.stringify(payload)
            });

            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Tyre creation failed, please try again");
                return
            }
            const data: TyreCreateResult = await res.json();
            setTyreConfirm(data);
            setFormValues(EMPTY_FORM);
            toast.success("Tyre Stock Added", {
                description: `${data.make} ${data.model}, ${data.stock_total} in stock`,
            });
        }
        catch {
            setError("Tyre creation failed, please try again");
        }
        finally {
            setSubmitting(false);
        }
    }
    return (
        <div id="add-tyre-form">
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="make">Make</label>
                    <input required type="text" name="make" id="make" placeholder="Continental" value={formValues.make} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="model">Model</label>
                    <input required type="text" name="model" id="model" placeholder="PremiumContact 6" value={formValues.model} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="width">Width</label>
                    <input required type="number" name="width" id="width" min="1" step="1" placeholder="205" value={formValues.width} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="aspect_ratio">Aspect ratio</label>
                    <input required type="number" name="aspect_ratio" id="aspect_ratio" min="1" step="1" placeholder="55" value={formValues.aspect_ratio} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="rim">Rim</label>
                    <input required type="number" name="rim" id="rim" min="1" step="1" placeholder="16" value={formValues.rim} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="speed_rating">Speed rating</label>
                    <input required type="text" name="speed_rating" id="speed_rating" placeholder="V" value={formValues.speed_rating} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="cost_price">Cost price</label>
                    <input required type="number" name="cost_price" id="cost_price" min="0.01" step="0.01" placeholder="24.99" value={formValues.cost_price} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="location">Stock location</label>
                    <input required type="text" name="location" id="location" placeholder="Unit2" value={formValues.location} onChange={handleChange} />
                </div>
                <div>
                    <label htmlFor="quantity">Quantity</label>
                    <input required type="number" name="quantity" id="quantity" min="1" step="1" placeholder="10" value={formValues.quantity} onChange={handleChange} />
                </div>
                <button type="submit" disabled={submitting}>Add Tyre</button>
            </form>
            {error && <p>{error}</p>}
            {tyreConfirm && (
                <div id="tyre-confirm-banner">
                    <h2>Tyre Stock Added</h2>
                    <p>{tyreConfirm.make + " " + tyreConfirm.model}</p>
                    <p>{tyreConfirm.width + "/" + tyreConfirm.aspect_ratio + "R" + tyreConfirm.rim + tyreConfirm.speed_rating}</p>
                    <p>{"£" + Number(tyreConfirm.cost_price).toFixed(2)}</p>
                    <p>{"In Stock: " + tyreConfirm.stock_total}</p>
                </div>
            )}
        </div>
    )
}