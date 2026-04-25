import { useEffect } from "react";
import { contentOrderCanceledArray } from "../../constants/contentOrders.constants";
import OTSelect from "../common/OTSelect";

const OTContentOrderCanceledSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
  name?: string;
}) => {
    useEffect(() => {
        if (value === undefined) onChange(1);
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : 1} 
          onChange={onChange} 
          style={style} 
        >
            {contentOrderCanceledArray.map((u, i) => (
                <OTSelect.Option key={i} value={i}>{u}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTContentOrderCanceledSelector;