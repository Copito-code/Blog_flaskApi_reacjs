import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { Article } from "../types/articles";




interface SearchBarProps {
    articles: Article[];
    //Se va a encargara de actualizar la lista de articulos filtrados en el componente padre
    setFilteredArticles?: (articles: Article[]) => void;
}


export const SearchBar:React.FC<SearchBarProps> = ({ articles, setFilteredArticles }) => {

    //Crear un estado obtener los resultados de la busqueda y actualizar la lista de articulos filtrados en el componente padre
    const [query, setQuery] = useState("");

    // Se va a ejecutar cada vez que query, articles o setFilteredArticles cambien
    useEffect(() => {
        if(setFilteredArticles) {
            if(query === "") {
            setFilteredArticles(articles);
            }
            else{
                setFilteredArticles(
                    articles.filter((article: Article) => 
                    article.title.toLowerCase().includes(query.toLowerCase()) ||
                    article.content.toLowerCase().includes(query.toLowerCase())
                    )
                )
            }
        }

        

    }, [query, articles, setFilteredArticles]);


    return (
        <div className="relative">
            <FontAwesomeIcon icon={faSearch} className="text-gray-500 absolute left-1 top-3 h-5 w-5 ml-3"/>
            <input 
            onChange={(e) => setQuery(e.target.value)}
            type="text"  
            placeholder="Buscar Articulos..." 
            className="bg-gray-300 text-black rounded-full pl-10 pr-4 py-2 focus:outline-none"/>
        </div>
    )
}