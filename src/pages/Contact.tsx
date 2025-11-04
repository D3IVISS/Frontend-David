export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h2 className="text-2xl font-bold mb-4">Contáctanos</h2>
      <form className="w-full max-w-md space-y-4">
        <input type="text" placeholder="Nombre" className="w-full border p-2 rounded" />
        <input type="email" placeholder="Correo" className="w-full border p-2 rounded" />
        <textarea placeholder="Mensaje" className="w-full border p-2 rounded"></textarea>
        <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Enviar
        </button>
      </form>
    </div>
  );
}
