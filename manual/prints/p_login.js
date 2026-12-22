const {tirar,fecha}=require('./base');
// Tela de entrada (22/12): Google em cima e a parte "Entrar com e-mail e senha" aberta
(async()=>{await tirar({tela:'login_padrao_metalico.html',arquivo:'login',semSessao:true,tema:'light',espera:1500,altura:900,
 ls:{'saga-movimento':'reduzido'},
 antes:async p=>{await p.click('#btnAbrirSenha');await p.evaluate(()=>document.activeElement.blur());},
 marcas:[{sel:'#btnGoogle',lado:'esquerda',dist:60},{sel:'#btnAbrirSenha',lado:'esquerda',dist:60},{sel:'#loginEmail',lado:'esquerda',dist:60},{sel:'#loginSenha',lado:'esquerda',dist:60},
  {sel:'.manter',lado:'esquerda',dist:60},{sel:'#linkEsqueciSenha',lado:'direita',dist:60},{sel:'#btnEntrar',lado:'esquerda',dist:60}]});await fecha();})();
