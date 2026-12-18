import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { storage } from "./firebaseConfig";

// Tải ảnh lên thư mục images/ và trả về đường dẫn tải xuống.
export const uploadImage = (image: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const uploadTask = uploadBytesResumable(ref(storage, `images/${image.name}`), image);
        uploadTask.on(
            "state_changed",
            undefined,
            (error) => {
                console.error("Upload failed", error);
                reject(error);
            },
            () => {
                getDownloadURL(uploadTask.snapshot.ref).then(resolve);
            }
        );
    });
