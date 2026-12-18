<script lang="ts">
  // Scholar's Archive: export/restore this device's saves and review a legacy backup.
  import BackupPanel from '../BackupPanel.svelte'
  import LegacyBackupReview from '../LegacyBackupReview.svelte'
  import type { BackupVault } from '../../core/backup-vault'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import type { Workspace } from '../../core/workspace'

  let {
    store,
    owner,
    vault,
    lastExport,
    onExport,
    onRestore,
  }: {
    store: LocalWorkspaceStore
    owner: string
    vault: BackupVault
    lastExport: string | null
    onExport: (at: string) => void
    onRestore: (next: Workspace) => void
  } = $props()
</script>

<BackupPanel
  {store}
  {owner}
  retain={text => vault.retain(text)}
  loadRecovery={() => vault.latest()}
  {lastExport}
  {onExport}
  {onRestore}
/>
<LegacyBackupReview {store} {owner} retain={text => vault.retain(text)} {onRestore} />
