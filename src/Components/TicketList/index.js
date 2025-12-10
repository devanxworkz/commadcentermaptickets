// import { useEffect, useState } from "react";
// import { TicketAPI } from "../api/ticketApi";


// export default function TicketList({ onSelect }) {
// const [tickets, setTickets] = useState([]);


// const load = async () => {
// const data = await TicketAPI.getAll();
// setTickets(data);
// };


// useEffect(() => {
// load();
// }, []);


// return (
// <div className="bg-[#1A1A1A] text-white p-6 rounded-xl shadow-xl mt-6">
// <h2 className="text-xl font-bold text-orange-500 mb-4">Tickets</h2>


// <table className="w-full text-left">
// <thead>
// <tr className="text-orange-400 border-b border-gray-700">
// <th>ID</th>
// <th>VIN</th>
// <th>User</th>
// <th>Priority</th>
// <th>Status</th>
// </tr>
// </thead>
// <tbody>
// {tickets.map((t) => (
// <tr
// key={t.id}
// className="cursor-pointer hover:bg-black"
// onClick={() => onSelect(t.id)}
// >
// <td>{t.id}</td>
// <td>{t.vinnumber}</td>
// <td>{t.username}</td>
// <td className="text-orange-300">{t.priority}</td>
// <td>{t.status}</td>
// </tr>
// ))}
// </tbody>
// </table>
// </div>
// );
// }