// Los videos que salen en las pantallas de Mae Square. Van juntos en un solo archivo, pantallas/videos.mp4 (1664x576, sin sonido),
// para que el celular abra uno solo y todos corran a la vez. Cada linea dice de quien es y donde esta su pedazo.
// nombre, titulo, enlace que se abre al tocar la pantalla, [x, y, ancho, alto] dentro del mosaico en pixeles, cuanto sale (mas alto = mas pantallas)
// el primero es el principal: la torre y la escalera roja siempre lo muestran.
const MOSAICO=[1664,576],ARTISTAS=[
['MAE','2027','../2027/',[0,0,512,288],3],
['MAE','Bruder Klaus','../bruderklaus/',[0,288,512,288],1],
['MAE','CaixaForum','../caixaforum/',[512,0,320,576],1],
['MAE','Cour Marly','../louvre/',[832,0,320,576],1],
['MAE','Teshima','../teshima/',[1152,0,512,288],1]];
