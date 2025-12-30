import axiosInstance from "./axiosInstance";

export const registerApi = async ({ name, email, password }) => {
  const { data } = await axiosInstance.post("/auth/register", {
    name,
    email,
    password,
  });
  return data;
};

export const loginApi = async ({ email, password }) => {
  const { data } = await axiosInstance.post("/auth/login", { email, password });
  return data;
};

export const logoutApi = async ({id, name, email}) => {
  const { data } = await axiosInstance.post("/auth/logout", {id, name, email});
  return data;
};
