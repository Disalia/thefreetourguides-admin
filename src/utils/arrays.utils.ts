export const numberToArray = (number: number): number[] => {
    const arr: number[] = [];
    for (let i = 0; i < number; i++)
        arr.push(i);
    return arr;
}