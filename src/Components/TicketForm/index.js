// import { useState } from "react";
// import { TicketAPI } from "../api/ticketApi";


// export default function TicketForm({ onSuccess }) {
// const [form, setForm] = useState({
// vinnumber: "",
// username: "",
// phonenum: "",
// issuedescription: "",
// priority: "Low",
// techteamtouser: "",
// techteamtomember: "",
// image: null,
// });


// const update = (e) => {
// const { name, value, files } = e.target;
// setForm({ ...form, [name]: files ? files[0] : value });
// };


// const submit = async () => {
// const fd = new FormData();
// Object.keys(form).forEach((key) => fd.append(key, form[key]));


// await TicketAPI.create(fd);
// onSuccess();
// };


// return (
// <div className="bg-[#1A1A1A] text-white p-6 rounded-xl shadow-xl">
// <h2 className="text-xl font-bold text-orange-500 mb-4">Raise Ticket</h2>


// <div className="grid grid-cols-2 gap-4">
// <input name="vinnumber" placeholder="VIN Number" className="p-3 bg-black rounded" onChange={update} />
// <input name="username" placeholder="User Name" className="p-3 bg-black rounded" onChange={update} />
// <input name="phonenum" placeholder="Phone Number" className="p-3 bg-black rounded" onChange={update} />
// <select name="priority" className="p-3 bg-black rounded" onChange={update}>
// <option>Low</option>
// <option>Medium</option>
// <option>High</option>
// </select>


// <input name="techteamtouser" placeholder="Tech Team To User" className="p-3 bg-black rounded" onChange={update} />
// <input name="techteamtomember" placeholder="Tech Team To Member" className="p-3 bg-black rounded" onChange={update} />
// </div>


// <textarea
// name="issuedescription"
// placeholder="Issue Description"
// className="w-full mt-4 p-3 bg-black rounded"
// onChange={update}
// />


// <input type="file" name="image" className="mt-4" onChange={update} />


// <button onClick={submit} className="mt-4 bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded">Submit</button>
// </div>
// );
// }