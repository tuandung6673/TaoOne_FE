// Test không được chạm tới Firebase thật.
const unused = () => {
    throw new Error("Firebase không được gọi trong test");
};

module.exports = {
    initializeApp: () => ({}),
    getStorage: () => ({}),
    ref: unused,
    listAll: unused,
    getMetadata: unused,
    getDownloadURL: unused,
    uploadBytesResumable: unused,
};
