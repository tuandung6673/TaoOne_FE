export class Login {
    username: string = "";
    password: string = "";
}

export class Register {
    username: string = "";
    password: string = "";
}

export class ChangePasswordForm {
    old_password: string = "";
    new_password: string = "";
}

export class Address {
    id?: string = "";
    receiver_name: string = "";
    phone: string = "";
    tp: string = "";
    qh: string = "";
    px: string = "";
    address: string = "";
    is_default?: boolean = false;
}
