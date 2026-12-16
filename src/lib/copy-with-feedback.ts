import { toast } from "@/components/ui/rare-toast";

export async function copyWithFeedback(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard.");
  } catch (error) {
    toast.error("Could not copy to clipboard.");
    throw error;
  }
}
