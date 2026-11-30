import type { Metadata } from "next";
import { concelhos, localidadesVotacao } from "@/data";
import { site } from "@/data/site";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { AvisoDemo } from "@/components/ui/AvisoDemo";
import { EspacoReservado } from "@/components/ui/EspacoReservado";
import { Icone } from "@/components/ui/Icone";
import { ConsultaLocais } from "@/components/onde-votar/ConsultaLocais";

export const metadata: Metadata = { title: "Onde votar" };

export default function PaginaOndeVotar() {
  return (
    <>
      <CabecalhoPagina
        titulo="Onde votar"
        introducao="Escolha o concelho e a localidade para ver os locais de votação e as mesas de voto, quando disponíveis."
        trilho={[{ rotulo: "Onde votar" }]}
      />
      <Contentor className="space-y-8 py-8">
        <AvisoDemo>
          Os locais de votação, moradas e mesas apresentados são fictícios. Esta consulta não usa dados pessoais e não
          confirma a inscrição de nenhum eleitor.
        </AvisoDemo>

        <section aria-labelledby="titulo-servico-oficial">
          <h2 id="titulo-servico-oficial" className="text-xl font-bold">
            Consulta individual do eleitor
          </h2>
          <div className="mt-3">
            {site.servicoConsultaEleitoral ? (
              <a href={site.servicoConsultaEleitoral.url} className="botao botao-primario" rel="noopener">
                {site.servicoConsultaEleitoral.nome}
                <Icone nome="externo" />
              </a>
            ) : (
              <EspacoReservado titulo="Ligação ao serviço oficial de consulta eleitoral">
                <p>
                  A CNE poderá indicar aqui o endereço do serviço oficial onde cada eleitor confirma o seu local de voto.
                  Configuração: campo <code>servicoConsultaEleitoral</code> em <code>src/data/site.ts</code>.
                </p>
                <p className="mt-2">Este protótipo não pede número de identificação, credenciais nem outros dados pessoais.</p>
              </EspacoReservado>
            )}
          </div>
        </section>

        <ConsultaLocais concelhos={concelhos} localidades={localidadesVotacao} />
      </Contentor>
    </>
  );
}
