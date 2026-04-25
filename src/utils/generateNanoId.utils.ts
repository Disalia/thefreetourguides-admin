import { customAlphabet } from "nanoid";

export const generateNanoId = () => {
  const alphabet =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const nanoid = customAlphabet(alphabet, 18);
  return nanoid(); //=> "DrCLKKpHjUzdqKfLBv"
};
