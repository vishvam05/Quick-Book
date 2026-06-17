import React from 'react'

const MovieCard = ({movie}) => {
  return (
    <div className='flex flex-col justify-between p-3 bg-gray-800 rounded-2xl hover:-translate-y-1 trasition duration-300 w-66'>
      <img src={movie.backdrop_path} alt='Movie image' className='rounded-lg h-52 w-full'></img>
    </div>
  )
}

export default MovieCard