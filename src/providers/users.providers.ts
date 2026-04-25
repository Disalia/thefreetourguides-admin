import { apiInstance } from "./apis.providers";
import type { User } from "../types/api.types";

export const getUsers = async (): Promise<User[]> => {
    const { data } = await apiInstance.get("/users");
    return data.users;
};

export const getUsersWithTextQueryLimited = async (search: string, limit: number): Promise<User[]> => {
    const { data } = await apiInstance.get("/users", { params: { search, limit } });
    return data.users;
};

export const getUserById = async (id: string): Promise<User> => {
    const { data } = await apiInstance.get("/users/" + id);
    return data.user;
};

export const createUser = async (data: Partial<User>): Promise<User> => {
    const { data: d } = await apiInstance.post("/users/", data);
    return d.user;
};

export const updateUserById = async (id: string, data: Partial<User>): Promise<User> => {
    const { data: d } = await apiInstance.put("/users/" + id, data);
    return d.user;
};

export const updateUserPasswordById = async (id: string, password: string): Promise<string> => {
    const { data: d } = await apiInstance.put(`/users/${id}/password`, { UserPassword: password });
    return d.message;
};


export const sendResetPassword = async (email: string): Promise<unknown> => {
    const { data: d } = await apiInstance.post(`/userRecoveries`, { email });
    return d;
};