/* Print da barra de cima (logo VMM) para "Conhecer a tela". */
const {tirar,fecha}=require('./base');const D=require('./dados_aprovar');
(async()=>{
 await tirar(Object.assign({},D,{tela:'agentes_aprovar.html',arquivo:'topo',altura:760,recorte:{x:0,y:0,width:1440,height:300},ls:{'saga-aprovar-graficos-ocultos':'1'},
  marcas:[{sel:'.hamburger',lado:'baixo',dist:60},{sel:'.brand',lado:'baixo',dist:120},{sel:'#globalSearch',lado:'baixo',dist:60},{sel:'#notifBtn',lado:'baixo',dist:150},{sel:'#iaBtn',lado:'baixo',dist:90},{sel:'#ajudaBtn',lado:'baixo',dist:150},{sel:['#cadeadoBtn','#privBtn'],lado:'baixo',dist:90},{sel:'#themeToggle',lado:'baixo',dist:150},{sel:'#avatarTop',lado:'baixo',dist:90}]}));
 await fecha();})();
