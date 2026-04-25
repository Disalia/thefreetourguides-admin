export const cleanExtension = (file: File) => {
    const parts = file.name.split('.');
    const extension = parts[parts.length - 1].toLowerCase();
    return extension;
}