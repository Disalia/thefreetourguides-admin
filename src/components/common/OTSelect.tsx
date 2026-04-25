import React from 'react';
import { Select } from 'antd';
import type { SelectProps } from 'antd';

const OTSelect: React.FC<SelectProps> & { Option: typeof Select.Option } = (props) => {
  return (
    <Select
      getPopupContainer={trigger => trigger.parentElement || document.body}
      {...props}
    />
  );
};

OTSelect.Option = Select.Option;

export default OTSelect;