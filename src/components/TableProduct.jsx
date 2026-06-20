/* eslint-disable react/prop-types */

import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { getToken } from "../lib/clientAuth";

const TableProduct = ({ products, getProducts, currentUser }) => {

  const deleteProduct = async (id) => {
    const result = await Swal.fire({
      title: "Do you want to delete the product?",
      showCancelButton: true,
      confirmButtonText: "Delete",
    });

    if (result.isConfirmed) {
      try {
        const token = getToken();
        await axios.delete(`http://localhost:3000/api/products/${id}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } });
        toast.success("Delete a Product Successfully");
        getProducts();
      } catch (error) {
        toast.error(error.message);
      }
    }
  };
  return (
    <div className="mt-6 overflow-auto">
      <table className="table-auto mx-auto bg-white">
        <tbody>
          {products.map((product, index) => {
            return (
              <tr key={index}>
                <td className="p-4 border-b ">{product.name}</td>
                <td className="p-4 border-b ">{product.quantity}</td>
                <td className="p-4 border-b ">${product.price}</td>
                <td className="p-4 border-b ">
                    <img src={product.image} className="w-full"/>
                </td>
                <td className="p-4 border-b ">
                  <div className="flex gap-2">
                    {currentUser && product.owner === currentUser.id ? (
                      <>
                        <Link  to={`/edit/${product._id}`} className="inline-block text-sm font-semibold text-white px-2 py-1 bg-blue-500 rounded hover:bg-blue-600">Edit</Link>
                        <button onClick={() => deleteProduct(product._id)} className="inline-block text-sm font-semibold text-white px-2 py-1 bg-red-500 rounded hover:bg-red-600">Delete</button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TableProduct;
