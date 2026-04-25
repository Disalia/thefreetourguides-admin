import { webUrl } from "../constants/urls.constants";

export const tourUrlProvider = (slug: string) => `${webUrl}/t/${slug}`;