import { useEffect, useState } from "react";
import { useParams } from "react-router"
import { apiFetch } from "../api/auth";
import { AddStockForm } from "../components/AddStockForm";
import { AddNewStockLocationForm } from "../components/AddNewStockLocationForm";
import { RemoveStockForm } from "../components/RemoveStockForm";
import { MoveStockForm } from "../components/MoveStockForm";

interface TyreStockResult {
    make: string;
    model: string;
    width: number;
    aspect_ratio: number;
    rim: number;
    speed_rating: string;
    stock_locations: Record<string, number>;
    total_stock: number;
}

export function TyreStockPage () {
    const { tyreId } = useParams();
    const [ tyreStock, setTyreStock ] = useState<TyreStockResult | null>(null);
    const [ tyreError, setTyreError ] = useState("");
    const [ refreshTyreStock, setRefreshTyreStock ] = useState(0);
    
    useEffect( () => {
        const loadTyres = async (id: string) => {
            setTyreError("");
            try {
                const res = await apiFetch(`/api/tyre/check-stock/${id}`);
                if(!res.ok) {
                    setTyreError("Tyre Not Found");
                    return
                }
                const data: TyreStockResult = await res.json();
                setTyreStock(data);
            }
            catch {
                setTyreError("Something went wrong, please try again");
            }
        };
        if(tyreId !== undefined) {
            loadTyres(tyreId);
        }
    }, [tyreId, refreshTyreStock]);
    if(tyreId == undefined) return <p>Tyre Not Found</p>
    if(tyreError) return <p>{tyreError}</p>
    if(!tyreStock ) return <p>Tyres Stocks Loading...</p>
    return (
        <>
        <div>
            <h1 className="text-3xl font-bold text-brand">{tyreStock.make} {tyreStock.model}</h1>
            <p>{tyreStock.width}/{tyreStock.aspect_ratio} R{tyreStock.rim} {tyreStock.speed_rating}</p>
            <p>{tyreStock.total_stock} In Stock</p>
            {Object.entries(tyreStock.stock_locations).map(([loc, amount]) => {
                return (
                    <div key={loc}>
                    <p>{loc}</p>
                    <p>{amount}</p>
                    </div>
                )
            })}
        </div>
        <AddStockForm key={tyreId} tyre_id={tyreId} locations={Object.keys(tyreStock.stock_locations)} updateStock={() => setRefreshTyreStock(prev => (prev + 1) )}/>
        <AddNewStockLocationForm tyre_id={tyreId} updateStock={() => setRefreshTyreStock(prev => (prev + 1))}/>
        <RemoveStockForm key={`remove-${tyreId}`}  tyre_id={tyreId} locations={Object.keys(tyreStock.stock_locations)} updateStock={()=> setRefreshTyreStock(prev => (prev+1) )}/>
        <MoveStockForm key={`move-${tyreId}`} tyre_id={tyreId} locations={Object.keys(tyreStock.stock_locations)} updateStock={()=> setRefreshTyreStock(prev => (prev+1) )} />
        </>
    )
}