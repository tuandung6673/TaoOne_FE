export const USER_ROLE = {
    admin: 'admin',
    customer: 'customer'
}

export interface AuthResponseData {
    username: string;
    role: string;
    token: string;
}
