import { useEffect, useState } from "react";
import { getTours, getToursByOrdeId } from "../../providers/apis.providers";
import { getProviderToursByProvId } from "../../providers/providerTours.providers";
import type { Tour } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTTourSelector = ({ onChange, value, style, ordeId, provId = false }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
  ordeId?: number;
  provId?: boolean;
}) => {
    const [tours, setTours] = useState<Tour[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                let t: Tour[] = [];

                if (provId) {
                    // Convert provider tours to regular tours
                    const providerTours = await getProviderToursByProvId(provId);
                    t = providerTours.map(pt => ({
                        TourID: pt.TourID,
                        TourName: pt.tours?.TourName || '',
                    } as Tour));
                } else if (ordeId) {
                    t = await getToursByOrdeId(ordeId);
                } else {
                    t = await getTours();
                }
                
                setTours(t);
                if (value === undefined && t.length > 0) {
                    onChange(t[0].TourID);
                }
            } catch (error) {
                console.error("Error loading tours:", error);
            }
        }
        cargarData();
    }, [onChange, ordeId, provId, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value.toString() : tours.length ? tours[0].TourID.toString() : undefined} 
          onChange={(value) => onChange(Number(value))} 
          style={style}
          placeholder="Cargando..."
        >
            {tours.map(t => (
                <OTSelect.Option key={t.TourID} value={t.TourID.toString()}>{t.TourName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTTourSelector;