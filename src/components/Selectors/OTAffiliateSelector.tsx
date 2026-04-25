import { useEffect, useState } from "react";
import { getAffiliates } from "../../providers/affiliates.providers";
import type { GetAffiliates } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTAffiliateSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [affiliates, setAffiliates] = useState<GetAffiliates[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const a = await getAffiliates();
                setAffiliates(a as GetAffiliates[]);
                if (value === undefined && a.length > 0) {
                    onChange(a[0].AffiID);
                }
            } catch (error) {
                console.error("Error loading affiliates:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    const affiliatesList = affiliates.map(item => {
        if (item.affiliates) {
            return {
                ...item,
                AffiName: item.affiliates.AffiName,
                AffiCode: item.affiliates.AffiCode,
            }
        }
        return {
            ...item,
            AffiName: item.AffiName,
            AffiCode: item.AffiCode,
        }
    })

    return (
        <OTSelect 
          value={value ? value : affiliates.length ? affiliates[0].AffiID : undefined} 
          onChange={onChange} 
          style={style}
          showSearch 
          filterOption={(input, option) => {
              let text = '';
              if (option && option.children) {
                  if (Array.isArray(option.children)) {
                      for (let i = 0; i < option.children.length; i++) {
                          text += option.children[i];
                      }
                  } else {
                      text += option.children;
                  }
              }
              return text.toLowerCase().indexOf(input.toLowerCase()) >= 0;
          }}
          placeholder="Cargando..."
        >
            {affiliatesList.map(a => (
                <OTSelect.Option key={a.AffiID} value={a.AffiID}>
                    {a.AffiName} | {a.AffiCode}
                </OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTAffiliateSelector;