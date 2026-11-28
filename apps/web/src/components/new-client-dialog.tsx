import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@recpm/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { api, unwrap } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { ClientForm } from "./client-form";

type Created = Awaited<ReturnType<typeof createClient>>;
const createClient = (json: Parameters<typeof api.clients.$post>[0]["json"]) =>
  unwrap(api.clients.$post({ json }));

/**
 * Cadastro de cliente em modal. Usado na lista de clientes e, como cadastro rápido,
 * no formulário de projeto. Só chama onCreated depois de recarregar as listas de clientes.
 */
export function NewClientDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (c: Created) => void | Promise<void>;
}) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: createClient,
    onSuccess: async (c) => {
      toast.success(t("clients.created", { name: c.name }));
      await qc.invalidateQueries({ queryKey: ["clients"] });
      await onCreated(c);
    },
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent closeLabel={t("common.cancel")} className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("clients.new")}</DialogTitle>
        </DialogHeader>
        <ClientForm
          submitLabel={t("clients.create")}
          pending={create.isPending}
          error={create.error ? errorMessage(t, create.error) : null}
          onSubmit={(v) => create.mutate(v as never)}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
