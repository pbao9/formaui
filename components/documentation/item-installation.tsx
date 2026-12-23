import { InstallationCommand } from "@/components/documentation/installation-command"
import type { RegistryItem } from "@/lib/registry"

export function ItemInstallation({ item }: { item: RegistryItem }) {
  return (
    <>
      <h2 id="installation">Installation</h2>
      <InstallationCommand name={item.name} />
      <p>
        The command writes{" "}
        {item.files.map((file, index) => (
          <span key={file.target}>
            {index > 0 && (index === item.files.length - 1 ? " and " : ", ")}
            <code>{file.target.replace("@", "")}</code>
          </span>
        ))}{" "}
        and adds what it needs
        {item.dependencies.length > 0 && (
          <>
            :{" "}
            {item.dependencies.map((dependency, index) => (
              <span key={dependency}>
                {index > 0 && ", "}
                <code>{dependency}</code>
              </span>
            ))}
          </>
        )}
        {item.registryDependencies.length > 0 && (
          <> and shadcn/ui’s {item.registryDependencies.join(" and ")}</>
        )}
        {"css" in item && item.css && ", and the glass utilities in your global stylesheet"}. To
        install by hand, copy the source at the end of this page.
      </p>
    </>
  )
}
