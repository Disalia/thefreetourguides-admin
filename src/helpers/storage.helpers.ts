export const saveFilters = (filters: Record<string, unknown>) => localStorage.setItem('_filters', JSON.stringify(filters));

export const loadFilters = () => JSON.parse(localStorage.getItem('_filters') || 'null');

export const removeFilters = () => localStorage.removeItem('_filters');



export const saveOrderData = (orderData: Record<string, unknown>) => localStorage.setItem('_orderData', JSON.stringify(orderData));

export const theresOrderData = () => localStorage.getItem('_orderData') !== null;

export const loadOrderData = () => JSON.parse(localStorage.getItem('_orderData') || 'null');

export const removeOrderData = () => localStorage.removeItem('_orderData');


export const saveContentOrder = (contentOrder: Record<string, unknown>) => localStorage.setItem('_contentOrder', JSON.stringify(contentOrder));

export const theresContentOrder = () => localStorage.getItem('_contentOrder') !== null;

export const loadContentOrder = () => JSON.parse(localStorage.getItem('_contentOrder') || 'null');

export const removeContentOrder = () => localStorage.removeItem('_contentOrder');


export const saveInfoAssistants = (infoAssistants: Record<string, unknown>) => localStorage.setItem('_infoAssistants', JSON.stringify(infoAssistants));

export const theresInfoAssistants = () => localStorage.getItem('_infoAssistants') !== null;

export const loadInfoAssistants = () => JSON.parse(localStorage.getItem('_infoAssistants') || 'null');

export const removeInfoAssistants = () => localStorage.removeItem('_infoAssistants');