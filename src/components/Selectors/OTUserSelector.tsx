import { useEffect, useState } from "react";
import { getUserById, getUsersWithTextQueryLimited } from "../../providers/users.providers";
import type { User } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTUserSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        const loadData = async () => {
            if (value !== undefined) {
                try {
                    const u = await getUserById(value.toString());
                    if (u !== undefined) {
                        setUsers([u]);
                    }
                } catch (error) {
                    console.error("Error loading user:", error);
                }
            }
        }
        loadData();
    }, [value]);

    const filterUsers = async (txt: string) => {
        try {
            let u: User[] = [];
            if (txt && txt.length >= 3) {
                u = await getUsersWithTextQueryLimited(txt, 10); // Add limit parameter
            }
            setUsers(u);
        } catch (error) {
            console.error("Error filtering users:", error);
        }
    }

    return (
        <OTSelect
            showSearch
            value={value !== undefined ? value : undefined}
            showArrow={false}
            filterOption={false}
            onChange={onChange}
            style={style}
            onSearch={filterUsers}
            placeholder={"Nombre, Apellido/s o eMails (min 3 char.)"}
        >
            {users.map(u => (
                <OTSelect.Option value={u.UserID} key={"u" + u.UserID}>
                    {u.UserFirstName}
                </OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTUserSelector;