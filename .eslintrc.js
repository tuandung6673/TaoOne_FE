// Luật ranh giới kiến trúc. Chiều phụ thuộc: app -> features -> core -> shared.
const fs = require("fs");
const path = require("path");

// Đọc danh sách feature từ thư mục: feature mới tự động được áp luật.
const features = fs
  .readdirSync(path.join(__dirname, "src/features"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const zones = [
  { target: "./src/shared", from: "./src/core", message: "shared không được import core." },
  { target: "./src/shared", from: "./src/features", message: "shared không được import feature." },
  { target: "./src/shared", from: "./src/app", message: "shared không được import app." },
  { target: "./src/core", from: "./src/features", message: "core không được import feature." },
  { target: "./src/core", from: "./src/app", message: "core không được import app." },
  { target: "./src/features", from: "./src/app", message: "feature không được import app." },
  ...features.map((name) => ({
    target: `./src/features/${name}`,
    from: "./src/features",
    except: [`./${name}`],
    message: "Feature không được import feature khác. Hãy ghép chúng ở src/app.",
  })),
];

module.exports = {
  extends: ["react-app", "react-app/jest"],
  settings: {
    // Cần để luật phân giải được đường dẫn tới file TypeScript.
    "import/resolver": { node: { extensions: [".js", ".jsx", ".ts", ".tsx"] } },
  },
  rules: {
    eqeqeq: "off",
    // Đã gỡ hoàn toàn PrimeReact: dùng antd và @ant-design/icons.
    "no-restricted-imports": ["error", {
      patterns: [{ group: ["primereact", "primereact/*", "primeicons", "primeicons/*"], message: "Đã chuyển sang antd và @ant-design/icons." }],
    }],
    "import/no-restricted-paths": ["error", { basePath: __dirname, zones }],
  },
  overrides: [
    {
      // app chỉ dùng feature qua cổng công khai index.ts.
      files: ["src/app/**/*.{ts,tsx}"],
      rules: {
        "no-restricted-imports": ["error", {
          patterns: [{ group: ["primereact", "primereact/*", "primeicons", "primeicons/*"], message: "Đã chuyển sang antd và @ant-design/icons." }, { group: ["**/features/*/**"], message: "Chỉ import feature qua index.ts của nó." }],
        }],
      },
    },
    {
      // UI và tiện ích dùng chung không được tự gọi dịch vụ bên ngoài.
      files: ["src/shared/**/*.{ts,tsx}"],
      rules: {
        "no-restricted-imports": ["error", {
          paths: [{ name: "axios", message: "shared không được gọi API." }],
          patterns: [{ group: ["primereact", "primereact/*", "primeicons", "primeicons/*"], message: "Đã chuyển sang antd và @ant-design/icons." }, { group: ["firebase/*"], message: "shared không được gọi dịch vụ bên ngoài." }],
        }],
      },
    },
  ],
};
