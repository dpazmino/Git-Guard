import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GitBranch, Loader2 } from "lucide-react";
import { SiGithub, SiGitlab } from "react-icons/si";

const formSchema = z.object({
  url: z
    .string()
    .url("Please enter a valid URL")
    .refine(
      (url) =>
        url.includes("github.com") || url.includes("gitlab.com"),
      "URL must be from GitHub or GitLab"
    ),
});

type FormValues = z.infer<typeof formSchema>;

interface RepositoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (url: string) => Promise<void>;
  isSubmitting: boolean;
}

export function RepositoryForm({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: RepositoryFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    await onSubmit(values.url);
    form.reset();
  };

  const url = form.watch("url");
  const isGitHub = url.includes("github.com");
  const isGitLab = url.includes("gitlab.com");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-primary" />
            Analyze Repository
          </DialogTitle>
          <DialogDescription>
            Enter a GitHub or GitLab repository URL to generate business requirement documents from multiple perspectives.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository URL</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="https://github.com/owner/repo"
                        {...field}
                        data-testid="input-repo-url"
                        className="pr-10"
                      />
                      {(isGitHub || isGitLab) && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {isGitHub && <SiGithub className="h-4 w-4 text-muted-foreground" />}
                          {isGitLab && <SiGitlab className="h-4 w-4 text-orange-500" />}
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormDescription>
                    Supports public repositories from GitHub and GitLab
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="button-submit-analysis"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Start Analysis"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
