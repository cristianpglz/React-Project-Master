import {useState, useEffect} from 'react';



// Manejador del estado de la peticion a la API
export const useFetch = (url) => { 
  const [data, setData] = useState(null); // Guardamos la respuesta de la API,si no hay nada, vale NULL
  const [loading, setLoading] = useState(Boolean(url)); // Guardamos el estado de la peticion a la API,si no hay nada, vale FALSE
  const [error, setError] = useState(null); // Guardamos los errores de la peticion a la API, si no hay nada, vale NULL  
  useEffect(() => {
    if (!url) {
      // Si no hay URL, no hacemos la peticion a la API y limpiamos los estados
        setData(null);
        setLoading(false);
        setError(null);
        return;
      }
  
  const controller = new AbortController(); // Creamos un controlador para poder abortar la peticion a la API si el componente se desmonta antes de que la peticion termine

  // Funcion asincrona que hace la peticion a la API y maneja los estados anteriores
  async function fetchData() {
    setLoading(true);
    setError(null);

    try { // Recibimos la respuesta,si es correcta, se combierte a JSON y se guarda,si no, se lanza el error
      const response = await fetch(url, { signal: controller.signal});
      if (!response.ok) {
        throw new Error('error ' + response.status);
      }
      const json = await response.json();
      setData(json);
    } catch (err) { // Recibimos el error,si es un AbortError,no se realiza ninguna accion,si no,se guarda el error y se limpia la data
      if (err.name === 'AbortError'){
        return;
      }
    
      setData(null);
      setError(err.message);
    }
    finally { // Se ejecuta siempre,si la peticion no ha sido abortada,se cambia el estado de loading a false,si no,no se hace nada
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  fetchData(); // Llamamos a la funcion asincrona que hace la peticion a la API
  return () => controller.abort(); // Se ejecuta cuando el componente se desmonta,abortando la peticion a la 
},[url]); // Se modifica la url y se vuelve a llamar a la funcion cuando el usuario escribe algo en el input,si no hay nada,la url es null y no se hace la peticion a la API
  return {data, loading, error};
}