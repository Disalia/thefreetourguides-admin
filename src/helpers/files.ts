import { apiUrl } from '../constants/urls.constants';


export const fileToBase64 = (file: File, deleteData = true): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(deleteData ? reader.result!.toString().substring(reader.result!.toString().indexOf('base64,') + 7) : reader.result!.toString());
  reader.onerror = error => reject(error);
});

export const downloadFileFromURL = (url: string, fileName = "image.png") => {
  const element = document.createElement("a");
  const file = new Blob([url]);
  element.href = URL.createObjectURL(file);
  element.download = fileName;
  element.click();
}

export const downloadFileFromBase64 = (base64: string, fileName = "image.png") => {
  const element = document.createElement("a");
  element.href = base64;
  element.download = fileName;
  element.click();
}

export const toUrlFile = (f: string | undefined) => (`${apiUrl}/f/${f != undefined ? f : 'noimage.png'}`);