// Testes da site-contatos-receber (node supabase/functions/site-contatos-receber/testes.mjs). Dados INVENTADOS.
import { horaOk, assinar, assinaturaOk, lerEnvios, limparEnvio, MAX_ENVIOS } from './logica.js';
import { webcrypto, createHmac } from 'node:crypto';
const subtle = webcrypto.subtle;
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) ok++; else { falhas++; console.log('FALHOU:', nome, extra !== undefined ? JSON.stringify(extra) : ''); } }

const SEG = 'sagasite_' + 'ab'.repeat(32);
const agora = Date.now(), hora = String(Math.floor(agora / 1000));
const corpo = JSON.stringify({ id_envio: 'x1', tipo: 'formulario', nome: 'Pessoa Inventada', email: 'inventada@exemplo.com' });

// assinatura igual à que o site faz no Node (createHmac)
const doSite = 'sha256=' + createHmac('sha256', SEG).update(hora + '.' + corpo).digest('hex');
confere('mesma assinatura do Node', (await assinar(SEG, hora, corpo, subtle)) === doSite);
confere('assinatura certa', await assinaturaOk(SEG, hora, corpo, doSite, subtle));
confere('maiúsculas também valem', await assinaturaOk(SEG, hora, corpo, doSite.toUpperCase().replace('SHA256=', 'sha256='), subtle));
confere('corpo mudado', !(await assinaturaOk(SEG, hora, corpo.replace('Inventada', 'Outra'), doSite, subtle)));
confere('hora mudada', !(await assinaturaOk(SEG, String(Number(hora) + 1), corpo, doSite, subtle)));
confere('chave errada', !(await assinaturaOk(SEG + 'x', hora, corpo, doSite, subtle)));
confere('sem cabeçalho', !(await assinaturaOk(SEG, hora, corpo, null, subtle)));
confere('cabeçalho torto', !(await assinaturaOk(SEG, hora, corpo, 'abc', subtle)));
confere('sem chave no cofre', !(await assinaturaOk(null, hora, corpo, doSite, subtle)));

confere('hora agora', horaOk(hora, agora).ok);
confere('hora 4 min atrás', horaOk(String(Number(hora) - 240), agora).ok);
confere('hora 6 min atrás', !horaOk(String(Number(hora) - 360), agora).ok);
confere('hora em milissegundos recusada', !horaOk(String(agora), agora).ok);
confere('sem hora', !horaOk('', agora).ok && /x-saga-hora/.test(horaOk('', agora).motivo));

let l = lerEnvios(corpo);
confere('um envio', l.um === true && l.envios.length === 1);
l = lerEnvios(JSON.stringify({ envios: [{ tipo: 'ping' }, { tipo: 'formulario' }] }));
confere('lista', l.um === false && l.envios.length === 2);
confere('lista vazia', !!lerEnvios('{"envios":[]}').erro);
confere('lista grande', !!lerEnvios(JSON.stringify({ envios: Array.from({ length: MAX_ENVIOS + 1 }, () => ({})) })).erro);
confere('item que não é objeto', !!lerEnvios('{"envios":[1]}').erro);
confere('não JSON', /JSON/.test(lerEnvios('nada').erro));
confere('array solto', !!lerEnvios('[1,2]').erro);
confere('corpo grande', !!lerEnvios('x'.repeat(200_001)).erro);

const c = limparEnvio({ tipo: 'formulario', fonte: 'planilha', ip: '1.2.3.4', nome: 'A' });
confere('tira fonte e IP', c.fonte === undefined && c.ip === undefined && c.nome === 'A');

console.log(falhas ? `${falhas} FALHARAM, ${ok} certos` : `Todos os ${ok} testes certos`);
process.exit(falhas ? 1 : 0);
